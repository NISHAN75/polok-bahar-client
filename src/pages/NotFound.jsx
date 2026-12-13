import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import EmptyState from '../components/common/EmptyState.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
export default function NotFound() {
  const { t } = useLanguage();
  return (
    <main className="flex min-h-screen items-center justify-center">
      <EmptyState icon={SearchX} title={t('notFound')} action={<Link to="/" className="font-semibold text-primary-dark underline">{t('home')}</Link>} />
    </main>
  );
}
