export type UserRole = 'EMPLOYEE' | 'MANAGER' | 'ADMIN';

export interface AuthUser {
	id: string;
	username: string;
	email: string;
	role: UserRole;
}

export interface AuthState {
	token: string | null;
	user: AuthUser | null;
	status: 'idle' | 'loading' | 'succeeded' | 'failed';
	error?: string;
}