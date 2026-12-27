import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useSettings } from '../../hooks/useSettings.js';
import { getSummary } from '../../services/inventory.service.js';
import { formatNumber } from '../../utils/format.js';

export default function LowStock() {
  const { t, language } = useLanguage();
  const inventory = useSettings()?.inventory;
  const { data } = useQuery({ queryKey: ['inventory', 'summary'], queryFn: getSummary, retry: false });
  if (!inventory?.lowStockEnabled) return null;
  const low = data?.stockLevels?.filter((c) => c.pieces <= inventory.lowStockThreshold) ?? [];
  return low.length > 0 && (
    <p role="alert" className="rounded-lg border border-danger-line bg-danger-tint p-3 text-sm text-danger">
      {t('setLowStockAlert')}: {low.map((c) => `${language === 'bn' ? c.nameBn : c.nameEn} (${formatNumber(c.pieces, language)})`).join(', ')}
    </p>
  );
}
