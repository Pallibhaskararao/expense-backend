import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Toast {
	id: string;
	message: string;
	severity?: 'success' | 'info' | 'warning' | 'error';
}

interface NotificationState {
	toasts: Toast[];
}

const initialState: NotificationState = { toasts: [] };

const notificationSlice = createSlice({
	name: 'notifications',
	initialState,
	reducers: {
		pushToast(state, action: PayloadAction<Omit<Toast, 'id'>>) {
			state.toasts.push({ id: crypto.randomUUID(), ...action.payload });
		},
		dismissToast(state, action: PayloadAction<string>) {
			state.toasts = state.toasts.filter((t) => t.id !== action.payload);
		},
	},
});

export const { pushToast, dismissToast } = notificationSlice.actions;
export default notificationSlice.reducer;