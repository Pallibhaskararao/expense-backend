import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import http from '../../lib/http';
import type { ApprovalTask } from '../../types/approval';

interface ApprovalState {
	queue: ApprovalTask[];
	status: 'idle' | 'loading' | 'succeeded' | 'failed';
	error?: string;
}

const initialState: ApprovalState = { queue: [], status: 'idle' };

export const fetchApprovalQueue = createAsyncThunk('approvals/fetch', async () => {
	const { data } = await http.get('/approvals');
	return data as ApprovalTask[];
});

export const approveTask = createAsyncThunk('approvals/approve', async (payload: { id: string; comment?: string }) => {
	const { data } = await http.post(`/approvals/${payload.id}/approve`, { comment: payload.comment });
	return data as ApprovalTask;
});

export const rejectTask = createAsyncThunk('approvals/reject', async (payload: { id: string; comment?: string }) => {
	const { data } = await http.post(`/approvals/${payload.id}/reject`, { comment: payload.comment });
	return data as ApprovalTask;
});

const approvalSlice = createSlice({
	name: 'approvals',
	initialState,
	reducers: {},
	extraReducers: (builder) => {
		builder
			.addCase(fetchApprovalQueue.pending, (state) => {
				state.status = 'loading';
			})
			.addCase(fetchApprovalQueue.fulfilled, (state, action: PayloadAction<ApprovalTask[]>) => {
				state.status = 'succeeded';
				state.queue = action.payload;
			})
			.addCase(approveTask.fulfilled, (state, action: PayloadAction<ApprovalTask>) => {
				state.queue = state.queue.map((t) => (t.id === action.payload.id ? action.payload : t));
			})
			.addCase(rejectTask.fulfilled, (state, action: PayloadAction<ApprovalTask>) => {
				state.queue = state.queue.map((t) => (t.id === action.payload.id ? action.payload : t));
			});
	},
});

export default approvalSlice.reducer;