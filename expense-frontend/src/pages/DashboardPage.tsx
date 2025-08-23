import { Card, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	BarElement,
	ArcElement,
	Tooltip,
	Legend,
} from 'chart.js';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { fetchExpenses } from '../store/slices/expenseSlice';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function DashboardPage() {
	const dispatch = useDispatch<AppDispatch>();
	const { items } = useSelector((s: RootState) => s.expenses);

	useEffect(() => {
		dispatch(fetchExpenses(undefined));
	}, [dispatch]);

	const byCategory = useMemo(() => {
		const map = new Map<string, number>();
		for (const e of items) map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
		return Array.from(map.entries());
	}, [items]);

	const statusCounts = useMemo(() => {
		const statuses = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'] as const;
		return statuses.map((s) => items.filter((e) => e.status === s).length);
	}, [items]);

	return (
		<Grid container spacing={2}>
			<Grid size={{ xs: 12, md: 6 }}>
				<Card>
					<CardContent>
						<Typography variant="h6">Spend by Category</Typography>
						<Doughnut data={{
							labels: byCategory.map(([c]) => c),
							datasets: [{ data: byCategory.map(([, v]) => v), backgroundColor: ['#1976d2', '#9c27b0', '#2e7d32', '#ed6c02', '#d32f2f'] }],
						}} />
					</CardContent>
				</Card>
			</Grid>
			<Grid size={{ xs: 12, md: 6 }}>
				<Card>
					<CardContent>
						<Typography variant="h6">Expenses by Status</Typography>
						<Bar data={{
							labels: ['Draft', 'Submitted', 'Approved', 'Rejected'],
							datasets: [{ label: 'Count', data: statusCounts, backgroundColor: '#1976d2' }],
						}} options={{ responsive: true, plugins: { legend: { display: false } } }} />
					</CardContent>
				</Card>
			</Grid>
		</Grid>
	);
}