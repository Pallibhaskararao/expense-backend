import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/slices/authSlice';
import expenseReducer from '../store/slices/expenseSlice';
import approvalReducer from '../store/slices/approvalSlice';
import notificationReducer from '../store/slices/notificationSlice';

export const store = configureStore({
	reducer: {
		auth: authReducer,
		expenses: expenseReducer,
		approvals: approvalReducer,
		notifications: notificationReducer,
	},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;