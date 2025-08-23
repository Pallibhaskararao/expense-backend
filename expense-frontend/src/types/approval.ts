export interface ApprovalTask {
	id: string;
	expenseId: string;
	reviewerId: string;
	status: 'PENDING' | 'APPROVED' | 'REJECTED';
	comment?: string;
	updatedAt: string;
}