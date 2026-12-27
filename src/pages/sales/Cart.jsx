import { usePurityLabel } from '../../components/common/Metal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { money, total } from '../../utils/money.js';
import { Weight } from '../inventory/shared.jsx';

export const Line = ({ label, value, strong }) => (
  <div className={`flex justify-between gap-3 ${strong ? 'text-base font-bold' : ''}`}><span>{label}</span><span className="tabular-nums">{value}</span></div>
);

export default function Cart({ items, onRemove }) {
  const purityLabel = usePurityLabel();
  const { t, language } = useLanguage();
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">{t('posCartEmpty')}</p>;
  return (
    <div className="text-sm">
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item._id} className="space-y-1 py-3">
            <div className="flex justify-between gap-2">
              <p className="font-semibold">{item.productName[language]} <span className="font-normal text-muted">{item.sku} #{item.serial} · {purityLabel(item.metal, item.purity)}</span></p>
              {onRemove && <button type="button" className="text-danger underline" onClick={() => onRemove(item._id)}>{t('posRemove')}</button>}
            </div>
            <Weight value={item.net} />
            <Line label={t('posGold')} value={money(item.goldValue, language)} />
            <Line label={t('posMaking')} value={money(item.makingCharge, language)} />
            <Line label={t('posOther')} value={money(item.otherCharges, language)} />
            <Line label={t('posItemTotal')} value={money(item.sellingPrice, language)} />
          </li>
        ))}
      </ul>
      <div className="space-y-1 border-t-2 border-accent pt-3">
        <Line label={t('posSubtotal')} value={money(total(items), language)} />
        <Line label={t('posGrand')} value={money(total(items), language)} strong />
      </div>
    </div>
  );
}
