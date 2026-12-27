import { useQuery } from '@tanstack/react-query';
import Button from '../../components/ui/Button.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getDashboard } from '../../services/dashboard.service.js';

// The key starts with "dashboard" so every panel can be refreshed together.
export const usePanel = (path, params, enabled = true) => useQuery({
  queryKey: ['dashboard', path, params ?? null], queryFn: () => getDashboard(path, params), enabled, retry: false,
});

// Skeleton while loading, a retry button on error, otherwise the content.
export function Panel({ query, height = 'h-24', children }) {
  const { t } = useLanguage();
  if (query.isPending) return <div role="status" aria-label={t('loading')} className={`${height} animate-pulse rounded-lg bg-tint`} />;
  if (query.isError) {
    return (
      <div role="alert" className="space-y-2 text-sm text-danger">
        <p>{t('dashError')}</p>
        <Button variant="secondary" onClick={() => query.refetch()}>{t('retest')}</Button>
      </div>
    );
  }
  return children(query.data);
}

export function Toggle({ value, options, onChange, label }) {
  const { t } = useLanguage();
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}
          className={`rounded-lg border border-line px-3 py-1 text-sm ${value === key ? 'bg-primary font-semibold text-on-primary' : 'bg-surface hover:bg-tint'}`}>{t(text)}</button>
      ))}
    </div>
  );
}
