import { Add } from '@mui/icons-material';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { createExpense, deleteExpense, fetchExpenses, updateExpense } from '../store/slices/expenseSlice';

export default function ExpensesPage() {
	const dispatch = useDispatch<AppDispatch>();
	const { items } = useSelector((s: RootState) => s.expenses);
	const [query, setQuery] = useState('');
	const [open, setOpen] = useState(false);
	const [editing, setEditing] = useState<any | null>(null);
	const [form, setForm] = useState({ title: '', amount: 0, category: '', notes: '' });
	const filtered = useMemo(() => items.filter((e) => e.title.toLowerCase().includes(query.toLowerCase())), [items, query]);

	useEffect(() => { dispatch(fetchExpenses(undefined)); }, [dispatch]);

	const submit = () => {
		const fd = new FormData();
		fd.append('title', form.title);
		fd.append('amount', String(form.amount));
		fd.append('category', form.category);
		fd.append('notes', form.notes);
		if (editing) {
			dispatch(updateExpense({ id: editing.id, payload: fd }));
		} else {
			dispatch(createExpense(fd));
		}
		setOpen(false);
		setEditing(null);
		setForm({ title: '', amount: 0, category: '', notes: '' });
	};

	return (
		<Box>
			<Stack direction="row" spacing={2} sx={{ mb: 2 }}>
				<TextField placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
				<Button startIcon={<Add />} variant="contained" onClick={() => setOpen(true)}>New</Button>
			</Stack>
			<TableContainer component={Paper}>
				<Table size="small">
					<TableHead>
						<TableRow>
							<TableCell>Title</TableCell>
							<TableCell>Category</TableCell>
							<TableCell>Amount</TableCell>
							<TableCell>Status</TableCell>
							<TableCell align="right">Actions</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{filtered.map((e) => (
							<TableRow key={e.id} hover>
								<TableCell>{e.title}</TableCell>
								<TableCell>{e.category}</TableCell>
								<TableCell>${e.amount.toFixed(2)}</TableCell>
								<TableCell>{e.status}</TableCell>
								<TableCell align="right">
									<IconButton onClick={() => { setEditing(e); setForm({ title: e.title, amount: e.amount, category: e.category, notes: e.notes ?? '' }); setOpen(true); }}>✏️</IconButton>
									<IconButton onClick={() => dispatch(deleteExpense(e.id))}>🗑️</IconButton>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>

			<Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
				<DialogTitle>{editing ? 'Edit Expense' : 'New Expense'}</DialogTitle>
				<DialogContent>
					<Stack spacing={2} sx={{ mt: 1 }}>
						<TextField label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} fullWidth />
						<TextField label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} fullWidth />
						<TextField label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} fullWidth />
						<TextField label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} fullWidth multiline rows={3} />
					</Stack>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setOpen(false)}>Cancel</Button>
					<Button variant="contained" onClick={submit}>{editing ? 'Update' : 'Create'}</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
}