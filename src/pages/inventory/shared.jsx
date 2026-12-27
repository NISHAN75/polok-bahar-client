import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import Button from '../../components/ui/Button.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useSettings } from '../../hooks/useSettings.js';
import { formatNumber } from '../../utils/format.js';
import { formatGrams } from '../../utils/weight.js';

export const control = 'rounded-lg border border-line-strong bg-card px-3 py-2 text-sm';

// Vori-Ana-Roti-Point first, grams only as a reference.
export function Weight({ value, sign = '' }) {
  const { t, language } = useLanguage();
  const showGrams = useSettings()?.display.showGrams !== false;
  const text = ['vori', 'ana', 'roti', 'point'].map((unit) => `${formatNumber(value[unit], language)} ${t(`u_${unit}`)}`).join(' ');
  return (
    <span>
      <span className="block">{sign}{text}</span>
      {showGrams && <span className="block text-xs font-normal text-muted">{formatGrams(value.grams, language)} {t('iGramsShort')}</span>}
    </span>
  );
}

// Loading, error and empty states for one query.
export function State({ query, empty, children }) {
  const { t } = useLanguage();
  if (query.isPending) return <Loading />;
  if (query.isError) return <EmptyState title={t('invLoadError')} action={<Button variant="secondary" onClick={() => query.refetch()}>{t('retest')}</Button>} />;
  return empty ? <EmptyState title={t('invEmpty')} /> : children;
}

export function Pager({ page, pages, onPage }) {
  const { t, language } = useLanguage();
  if (!pages || (pages <= 1 && page <= 1)) return null;
  return (
    <div className="mt-4 flex items-center justify-end gap-3 text-sm">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>{t('prev')}</Button>
      <span>{formatNumber(page, language)} / {formatNumber(pages, language)}</span>
      <Button variant="secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>{t('next')}</Button>
    </div>
  );
}