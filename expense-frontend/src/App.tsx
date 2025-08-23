import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store';
import type { RootState } from './store';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ExpensesPage from './pages/ExpensesPage';
import ApprovalsPage from './pages/ApprovalsPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/Layout/AppLayout';
import { Snackbar, Alert } from '@mui/material';
import { dismissToast } from './store/slices/notificationSlice';
import { useEffect } from 'react';
import { getSocket } from './ws/socket';

function Notifier() {
	const { toasts } = useSelector((s: RootState) => s.notifications);
	const dispatch = useDispatch();
	const open = toasts.length > 0;
	useEffect(() => {
		const s = getSocket();
		s.on('expense:update', (m) => console.log('expense:update', m));
		s.on('notification', (msg: { message: string; severity?: 'success' | 'info' | 'warning' | 'error' }) => {
			console.log('notification', msg);
		});
		return () => { s.off('expense:update'); s.off('notification'); };
	}, []);
	return (
		<Snackbar open={open} autoHideDuration={4000} onClose={() => toasts[0] && dispatch(dismissToast(toasts[0].id))}>
			{toasts[0] && <Alert severity={toasts[0].severity ?? 'info'}>{toasts[0].message}</Alert>}
		</Snackbar>
	);
}

export default function App() {
	return (
		<Provider store={store}>
			<BrowserRouter>
				<Routes>
					<Route path="/login" element={<LoginPage />} />
					<Route path="/register" element={<RegisterPage />} />
					<Route element={<ProtectedRoute />}>
						<Route element={<AppLayout />}>
							<Route index element={<DashboardPage />} />
							<Route path="expenses" element={<ExpensesPage />} />
							<Route element={<ProtectedRoute roles={["MANAGER", "ADMIN"]} />}>
								<Route path="approvals" element={<ApprovalsPage />} />
							</Route>
						</Route>
					</Route>
					<Route path="*" element={<NotFoundPage />} />
				</Routes>
				<Notifier />
			</BrowserRouter>
		</Provider>
	);
}
