import { Alert, Box, Button, Container, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { register } from '../store/slices/authSlice';
import { Link, Navigate } from 'react-router-dom';

export default function RegisterPage() {
	const [form, setForm] = useState({ username: '', email: '', password: '', roleName: 'EMPLOYEE' as const });
	const { token, status, error } = useSelector((s: RootState) => s.auth);
	const dispatch = useDispatch<AppDispatch>();

	if (token) return <Navigate to="/" replace />;

	const submit = () => {
		dispatch(register(form));
	};

	return (
		<Container maxWidth="sm">
			<Box component={Paper} elevation={3} sx={{ p: 4, mt: 8 }}>
				<Typography variant="h5" gutterBottom>Create account</Typography>
				<Stack spacing={2}>
					<TextField label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} fullWidth />
					<TextField label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} fullWidth />
					<TextField label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} fullWidth />
					<TextField select label="Role" value={form.roleName} onChange={(e) => setForm({ ...form, roleName: e.target.value as any })}>
						<MenuItem value="EMPLOYEE">Employee</MenuItem>
						<MenuItem value="MANAGER">Manager</MenuItem>
						<MenuItem value="ADMIN">Admin</MenuItem>
					</TextField>
					{error && <Alert severity="error">{error}</Alert>}
					<Button variant="contained" disabled={status === 'loading'} onClick={submit}>Register</Button>
					<Typography variant="body2">Already have an account? <Link to="/login">Sign in</Link></Typography>
				</Stack>
			</Box>
		</Container>
	);
}