import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import http from '../../lib/http';
import type { Expense, ExpenseQuery } from '../../types/expense';

interface ExpenseState {
	items: Expense[];
	status: 'idle' | 'loading' | 'succeeded' | 'failed';
	selected?: Expense | null;
	error?: string;
}

const initialState: ExpenseState = { items: [], status: 'idle' };

export const fetchExpenses = createAsyncThunk(
	'expenses/fetch',
	async (query: ExpenseQuery | undefined) => {
		const { data } = await http.get('/expenses', { params: query });
		return data as Expense[];
	}
);

export const createExpense = createAsyncThunk(
	'expenses/create',
	async (payload: FormData) => {
		const { data } = await http.post('/expenses', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
		return data as Expense;
	}
);

export const updateExpense = createAsyncThunk(
	'expenses/update',
	async ({ id, payload }: { id: string; payload: FormData }) => {
		const { data } = await http.put(`/expenses/${id}`, payload, { headers: { 'Content-Type': 'multipart/form-data' } });
		return data as Expense;
	}
);

export const deleteExpense = createAsyncThunk('expenses/delete', async (id: string) => {
	await http.delete(`/expenses/${id}`);
	return id;
});

const expenseSlice = createSlice({
	name: 'expenses',
	initialState,
	reducers: {
		selectExpense(state, action: PayloadAction<string | null>) {
			state.selected = state.items.find((e) => e.id === action.payload) ?? null;
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchExpenses.pending, (state) => {
				state.status = 'loading';
			})
			.addCase(fetchExpenses.fulfilled, (state, action: PayloadAction<Expense[]>) => {
				state.status = 'succeeded';
				state.items = action.payload;
			})
			.addCase(fetchExpenses.rejected, (state, action) => {
				state.status = 'failed';
				state.error = action.error.message;
			})
			.addCase(createExpense.fulfilled, (state, action: PayloadAction<Expense>) => {
				state.items.unshift(action.payload);
			})
			.addCase(updateExpense.fulfilled, (state, action: PayloadAction<Expense>) => {
				state.items = state.items.map((e) => (e.id === action.payload.id ? action.payload : e));
			})
			.addCase(deleteExpense.fulfilled, (state, action: PayloadAction<string>) => {
				state.items = state.items.filter((e) => e.id !== action.payload);
			});
	},
});

export const { selectExpense } = expenseSlice.actions;
export default expenseSlice.reducer;