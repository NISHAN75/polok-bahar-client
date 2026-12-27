import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useSettings } from '../../hooks/useSettings.js';
import { getSummary } from '../../services/inventory.service.js';
import { formatNumber } from '../../utils/format.js';
import { METALS } from './Metal.jsx';

function Alert({ metal, threshold }) {
  const { t, language } = useLanguage();
  const { data } = useQuery({ queryKey: ['inventory', 'summary', metal], queryFn: () => getSummary(metal), retry: false });
  const low = data?.stockLevels?.filter((c) => c.pieces <= threshold) ?? [];
  return low.length > 0 && (
    <p role="alert" className="rounded-lg border border-danger-line bg-danger-tint p-3 text-sm text-danger">
      {t('setLowStockAlert')} ({t(`metal_${metal}`)}): {low.map((c) => `${language === 'bn' ? c.nameBn : c.nameEn} (${formatNumber(c.pieces, language)})`).join(', ')}
    </p>
  );
}

export default function LowStock() {
  const inventory = useSettings()?.inventory;
  if (!inventory?.lowStockEnabled) return null;
  return METALS.map((metal) => <Alert key={metal} metal={metal} threshold={inventory.lowStockThreshold} />);
}
