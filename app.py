import io
import math
import re
from typing import Iterable, List, Tuple

import streamlit as st
import pdfplumber
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer, pipeline
import torch


st.set_page_config(page_title="Legal PDF Summarizer", page_icon="⚖️", layout="wide")


@st.cache_resource(show_spinner=False)
def load_summarizer(model_name: str = "sshleifer/distilbart-cnn-12-6") -> Tuple[AutoTokenizer, AutoModelForSeq2SeqLM, callable]:
    """Load tokenizer, model, and summarization pipeline once per session."""
    device_index = 0 if torch.cuda.is_available() else -1
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
    summarization_pipeline = pipeline(
        task="summarization",
        model=model,
        tokenizer=tokenizer,
        device=device_index,
    )
    return tokenizer, model, summarization_pipeline


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def extract_pdf_text(uploaded_file: io.BytesIO) -> str:
    """Extract text from each page using pdfplumber with progress updates."""
    with pdfplumber.open(uploaded_file) as pdf:
        total_pages = len(pdf.pages)
        if total_pages == 0:
            return ""

        progress_bar = st.progress(0, text="Extracting PDF text...")
        extracted_pages: List[str] = []
        for page_index, page in enumerate(pdf.pages, start=1):
            page_text = page.extract_text() or ""
            extracted_pages.append(page_text)
            progress_bar.progress(page_index / total_pages, text=f"Extracting PDF text... ({page_index}/{total_pages})")
        progress_bar.empty()

    combined_text = "\n\n".join(extracted_pages)
    return normalize_whitespace(combined_text)


def count_tokens(text: str, tokenizer: AutoTokenizer) -> int:
    return len(tokenizer(text, add_special_tokens=True, truncation=False).input_ids)


def split_long_sentence_by_words(sentence: str, tokenizer: AutoTokenizer, max_tokens: int) -> List[str]:
    """Split a very long sentence into smaller chunks by words within token limit."""
    words = sentence.split()
    chunks: List[str] = []
    current_words: List[str] = []
    for word in words:
        tentative = (" ".join(current_words + [word])).strip()
        if tentative and count_tokens(tentative, tokenizer) <= max_tokens:
            current_words.append(word)
        else:
            if current_words:
                chunks.append(" ".join(current_words))
            current_words = [word]
    if current_words:
        chunks.append(" ".join(current_words))
    return chunks


def chunk_text_by_tokens(text: str, tokenizer: AutoTokenizer, max_tokens: int) -> List[str]:
    """Chunk text by sentence boundaries first, falling back to word-level splitting."""
    if not text:
        return []

    sentences = re.split(r"(?<=[\.!?])\s+", text)
    chunks: List[str] = []
    current_chunk: List[str] = []
    current_chunk_tokens = 0

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
        sentence_tokens = count_tokens(sentence, tokenizer)
        if sentence_tokens > max_tokens:
            # Split very long sentence further
            sub_chunks = split_long_sentence_by_words(sentence, tokenizer, max_tokens)
            for sub in sub_chunks:
                sub_tokens = count_tokens(sub, tokenizer)
                if current_chunk_tokens + sub_tokens <= max_tokens:
                    current_chunk.append(sub)
                    current_chunk_tokens += sub_tokens
                else:
                    if current_chunk:
                        chunks.append(" ".join(current_chunk))
                    current_chunk = [sub]
                    current_chunk_tokens = sub_tokens
        else:
            if current_chunk_tokens + sentence_tokens <= max_tokens:
                current_chunk.append(sentence)
                current_chunk_tokens += sentence_tokens
            else:
                if current_chunk:
                    chunks.append(" ".join(current_chunk))
                current_chunk = [sentence]
                current_chunk_tokens = sentence_tokens

    if current_chunk:
        chunks.append(" ".join(current_chunk))

    # Merge tiny trailing chunks if possible
    merged: List[str] = []
    for chunk in chunks:
        if not merged:
            merged.append(chunk)
            continue
        prev = merged[-1]
        if count_tokens(prev + " " + chunk, tokenizer) <= max_tokens:
            merged[-1] = (prev + " " + chunk).strip()
        else:
            merged.append(chunk)
    return merged


def summarize_chunks(
    chunks: List[str],
    summarizer: callable,
    *,
    min_length: int,
    max_length: int,
) -> List[str]:
    """Summarize each chunk sequentially while updating progress UI."""
    if not chunks:
        return []

    progress_bar = st.progress(0, text="Summarizing chunks...")
    summaries: List[str] = []
    total = len(chunks)
    for index, chunk in enumerate(chunks, start=1):
        result = summarizer(
            chunk,
            min_length=min_length,
            max_length=max_length,
            do_sample=False,
            truncation=True,
        )
        summary_text = result[0]["summary_text"].strip()
        summaries.append(summary_text)
        progress_bar.progress(index / total, text=f"Summarizing chunks... ({index}/{total})")
    progress_bar.empty()
    return summaries


def multi_round_reduce(
    text: str,
    tokenizer: AutoTokenizer,
    summarizer: callable,
    *,
    chunk_token_limit: int,
    min_length: int,
    max_length: int,
    max_rounds: int = 5,
) -> str:
    """Iteratively summarize until the text fits in one chunk or max rounds reached."""
    current_text = text

    for round_index in range(1, max_rounds + 1):
        if count_tokens(current_text, tokenizer) <= chunk_token_limit:
            # Final single-pass summary
            result = summarizer(
                current_text,
                min_length=min_length,
                max_length=max_length,
                do_sample=False,
                truncation=True,
            )
            return result[0]["summary_text"].strip()

        st.write(f"Round {round_index}: reducing {count_tokens(current_text, tokenizer)} tokens...")
        chunks = chunk_text_by_tokens(current_text, tokenizer, chunk_token_limit)
        chunk_summaries = summarize_chunks(
            chunks,
            summarizer,
            min_length=min_length,
            max_length=max_length,
        )
        combined = " \n".join(chunk_summaries)

        # If reduction stalled (very small improvement), force a harder cap by re-chunking combined summaries
        if count_tokens(combined, tokenizer) >= count_tokens(current_text, tokenizer):
            chunks = chunk_text_by_tokens(combined, tokenizer, chunk_token_limit)
            chunk_summaries = summarize_chunks(
                chunks,
                summarizer,
                min_length=min_length,
                max_length=max_length,
            )
            combined = " \n".join(chunk_summaries)

        current_text = combined

    # Final attempt after max rounds
    result = summarizer(
        current_text,
        min_length=min_length,
        max_length=max_length,
        do_sample=False,
        truncation=True,
    )
    return result[0]["summary_text"].strip()


def main() -> None:
    st.title("⚖️ Legal PDF Summarizer")
    st.write("Upload a legal PDF to extract its text and generate a concise summary.")

    with st.sidebar:
        st.header("Settings")
        chunk_token_limit = st.slider(
            "Chunk token limit",
            min_value=400,
            max_value=1024,
            value=800,
            step=50,
            help="Maximum tokens per chunk before summarization.",
        )
        min_summary_length = st.slider(
            "Min summary length (tokens)",
            min_value=30,
            max_value=300,
            value=60,
            step=10,
        )
        max_summary_length = st.slider(
            "Max summary length (tokens)",
            min_value=60,
            max_value=400,
            value=200,
            step=10,
        )
        model_name = st.text_input(
            "Hugging Face model",
            value="sshleifer/distilbart-cnn-12-6",
            help="Seq2Seq summarization model repo id.",
        )

    uploaded_file = st.file_uploader("Upload a legal PDF", type=["pdf"], accept_multiple_files=False)

    if uploaded_file is None:
        st.info("Please upload a PDF to begin.")
        return

    if st.button("Summarize Document", type="primary"):
        with st.spinner("Loading model..."):
            tokenizer, _model, summarizer = load_summarizer(model_name)

        with st.spinner("Extracting text from PDF..."):
            extracted_text = extract_pdf_text(uploaded_file)

        if not extracted_text:
            st.warning("No extractable text found in the PDF.")
            return

        st.success("Text extracted.")

        st.write("Preparing chunks...")
        initial_chunks = chunk_text_by_tokens(extracted_text, tokenizer, chunk_token_limit)
        st.write(f"Prepared {len(initial_chunks)} chunk(s) for initial summarization.")

        # First-pass summaries with progress
        first_pass_summaries = summarize_chunks(
            initial_chunks, summarizer, min_length=min_summary_length, max_length=max_summary_length
        )

        # Multi-round reduction if needed
        combined_first_pass = " \n".join(first_pass_summaries)
        final_summary = multi_round_reduce(
            combined_first_pass,
            tokenizer,
            summarizer,
            chunk_token_limit=chunk_token_limit,
            min_length=min_summary_length,
            max_length=max_summary_length,
            max_rounds=5,
        )

        st.subheader("Full Document Summary")
        st.text_area("Summary", value=final_summary, height=300)
        st.download_button(
            label="Download Summary",
            data=final_summary,
            file_name="summary.txt",
            mime="text/plain",
        )


if __name__ == "__main__":
    main()
