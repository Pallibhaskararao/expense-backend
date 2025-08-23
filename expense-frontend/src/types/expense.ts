export interface Expense {
	id: string;
	title: string;
	amount: number;
	category: string;
	incurredOn: string; // ISO date
	notes?: string;
	receiptUrl?: string;
	status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
	createdByUserId: string;
}

export interface ExpenseQuery {
	page?: number;
	size?: number;
	status?: string;
	category?: string;
	from?: string;
	to?: string;
}