package com.expenseMangementTracker.ExpenseTracker.Controller;
import com.expenseMangementTracker.ExpenseTracker.Model.Expense;
import com.expenseMangementTracker.ExpenseTracker.Model.FileMetadataDTO;
import com.expenseMangementTracker.ExpenseTracker.Model.UploadedFile;
import com.expenseMangementTracker.ExpenseTracker.Repository.ExpenseRepository;
import com.expenseMangementTracker.ExpenseTracker.Repository.FileRepository;
import com.expenseMangementTracker.ExpenseTracker.Service.FileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;


@RestController
@RequestMapping("/files")
public class FileController {

    @Autowired
    private FileService fileService;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private FileRepository fileRepository;

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> getFile(@PathVariable Long id) {
        UploadedFile file = fileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found with id: " + id));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getFileName() + "\"")
                .contentType(MediaType.parseMediaType(file.getFileType()))
                .body(file.getData());
    }

    @GetMapping
    public List<FileMetadataDTO> getAllFiles() {
        return fileRepository.findAll().stream()
                .map(file -> new FileMetadataDTO(
                        file.getId(),
                        file.getFileName(),
                        file.getFileType()
                ))
                .collect(Collectors.toList());
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("expenseId") Long expenseId
    ) {
        try {
            Expense expense = expenseRepository.findById(expenseId)
                    .orElseThrow(() -> new RuntimeException("Expense not found"));

            fileService.storeFile(file, expense);
            return ResponseEntity.ok("File uploaded successfully!");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Upload failed: " + e.getMessage());
        }
    }
}

