import { useLanguage } from '../../hooks/useLanguage.js';
import { formatNumber } from '../../utils/format.js';
import { UNIT_PARTS, unitRate } from '../../utils/goldRate.js';

// The price of 1 bhori, ana, roti and point for one bhori rate.
export default function BhoriBreakdown({ rate, withBhori = false, className = '' }) {
  const { t, language } = useLanguage();
  const rows = withBhori ? [['vori', 1], ...UNIT_PARTS] : UNIT_PARTS;
  return (
    <ul className={className}>
      {rows.map(([unit, parts]) => (
        <li key={unit} className="flex justify-between gap-3">
          <span>1 {t(`u_${unit}`)}</span><span>{formatNumber(unitRate(rate, parts), language)}</span>
        </li>
      ))}
    </ul>
  );
}
