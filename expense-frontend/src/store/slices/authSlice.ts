import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import http from '../../lib/http';
import type { AuthState, AuthUser } from '../../types/auth';

const initialState: AuthState = {
	token: localStorage.getItem('token'),
	user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user') as string) : null,
	status: 'idle',
};

export const login = createAsyncThunk(
	'auth/login',
	async (payload: { username: string; password: string }) => {
		const { data } = await http.post('/auth/login', payload);
		return data as { token: string; user: AuthUser };
	}
);

export const register = createAsyncThunk(
	'auth/register',
	async (payload: { username: string; email: string; password: string; roleName: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' }) => {
		const { data } = await http.post('/auth/register', payload);
		return data as { username: string };
	}
);

export const fetchMe = createAsyncThunk('auth/me', async () => {
	const { data } = await http.get('/auth/me');
	return data as AuthUser;
});

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		logout(state) {
			state.token = null;
			state.user = null;
			localStorage.removeItem('token');
			localStorage.removeItem('user');
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(login.pending, (state) => {
				state.status = 'loading';
			})
			.addCase(login.fulfilled, (state, action: PayloadAction<{ token: string; user: AuthUser }>) => {
				state.status = 'succeeded';
				state.token = action.payload.token;
				state.user = action.payload.user;
				localStorage.setItem('token', action.payload.token);
				localStorage.setItem('user', JSON.stringify(action.payload.user));
			})
			.addCase(login.rejected, (state, action) => {
				state.status = 'failed';
				state.error = action.error.message;
			})
			.addCase(fetchMe.fulfilled, (state, action: PayloadAction<AuthUser>) => {
				state.user = action.payload;
			})
			.addCase(register.pending, (state) => { state.status = 'loading'; })
			.addCase(register.fulfilled, (state) => { state.status = 'succeeded'; })
			.addCase(register.rejected, (state, action) => { state.status = 'failed'; state.error = action.error.message; });
	},
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;