import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Loading from '../components/common/Loading.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useLanguage } from '../hooks/useLanguage.js';

// Frontend guard for convenience only. The API enforces the real permissions.
export default function ProtectedRoute({ module, children }) {
  const { user, loading, can } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (module && !can(module)) return <EmptyState icon={ShieldAlert} title={t('noAccess')} />;
  return children ?? <Outlet />;
}