import { useSelector } from 'react-redux';
import type { RootState } from '../store';

export const useAuth = () => {
	const auth = useSelector((s: RootState) => s.auth);
	const isAuthenticated = Boolean(auth.token && auth.user);
	const hasRole = (roles: string[]) => {
		if (!auth.user) return false;
		return roles.includes(auth.user.role);
	};
	return { auth, isAuthenticated, hasRole };
};