import { Navigate, Outlet } from 'react-router-dom';
import type { Role } from '../types';
import { useAuth } from './AuthContext';

export function ProtectedRoute({ role }: { role: Role }) {
  const { session } = useAuth();
  return session?.role === role ? <Outlet /> : <Navigate to="/login" replace />;
}
