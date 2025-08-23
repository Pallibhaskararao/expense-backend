import { Button, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { approveTask, fetchApprovalQueue, rejectTask } from '../store/slices/approvalSlice';

export default function ApprovalsPage() {
	const dispatch = useDispatch<AppDispatch>();
	const { queue } = useSelector((s: RootState) => s.approvals);
	const [query, setQuery] = useState('');
	const filtered = useMemo(() => queue.filter((e) => e.id.toLowerCase().includes(query.toLowerCase())), [queue, query]);

	useEffect(() => { dispatch(fetchApprovalQueue()); }, [dispatch]);

	return (
		<Stack spacing={2}>
			<TextField placeholder="Filter" value={query} onChange={(e) => setQuery(e.target.value)} sx={{ maxWidth: 300 }} />
			<TableContainer component={Paper}>
				<Table size="small">
					<TableHead>
						<TableRow>
							<TableCell>Task ID</TableCell>
							<TableCell>Expense</TableCell>
							<TableCell>Status</TableCell>
							<TableCell>Updated</TableCell>
							<TableCell align="right">Actions</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{filtered.map((t) => (
							<TableRow key={t.id} hover>
								<TableCell>{t.id}</TableCell>
								<TableCell>{t.expenseId}</TableCell>
								<TableCell>{t.status}</TableCell>
								<TableCell>{new Date(t.updatedAt).toLocaleString()}</TableCell>
								<TableCell align="right">
									<Button size="small" variant="contained" onClick={() => dispatch(approveTask({ id: t.id }))} sx={{ mr: 1 }}>Approve</Button>
									<Button size="small" color="error" variant="outlined" onClick={() => dispatch(rejectTask({ id: t.id }))}>Reject</Button>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>
		</Stack>
	);
}