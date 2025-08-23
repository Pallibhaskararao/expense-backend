import { Alert, Box, Button, Container, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { login } from '../store/slices/authSlice';
import { Link, Navigate } from 'react-router-dom';

export default function LoginPage() {
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const { token, status, error } = useSelector((s: RootState) => s.auth);
	const dispatch = useDispatch<AppDispatch>();

	if (token) return <Navigate to="/" replace />;

	return (
		<Container maxWidth="sm">
			<Box component={Paper} elevation={3} sx={{ p: 4, mt: 12 }}>
				<Typography variant="h5" gutterBottom>Sign in</Typography>
				<Stack spacing={2}>
					<TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value)} fullWidth />
					<TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth />
					{error && <Alert severity="error">{error}</Alert>}
					<Button variant="contained" disabled={status === 'loading'} onClick={() => dispatch(login({ username, password }))}>Login</Button>
					<Typography variant="body2">No account? <Link to="/register">Register</Link></Typography>
				</Stack>
			</Box>
		</Container>
	);
}