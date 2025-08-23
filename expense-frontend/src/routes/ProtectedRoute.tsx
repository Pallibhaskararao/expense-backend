import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ roles }: { roles?: string[] }) {
	const { isAuthenticated, hasRole } = useAuth();
	if (!isAuthenticated) return <Navigate to="/login" replace />;
	if (roles && !hasRole(roles)) return <Navigate to="/" replace />;
	return <Outlet />;
}