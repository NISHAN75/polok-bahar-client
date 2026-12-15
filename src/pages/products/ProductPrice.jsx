import { useLanguage } from '../../hooks/useLanguage.js';
import { formatNumber } from '../../utils/format.js';

// Without a rate there is no price. A rate dated before today is shown as old.
export default function ProductPrice({ product }) {
  const { t, language } = useLanguage();
  if (product.sellingPrice == null) return <span className="text-muted">{t('pNoRate')}</span>;
  return (
    <span>{formatNumber(product.sellingPrice, language)}
      {product.rate.isOld && <span title={product.rate.effectiveDate} className="ml-2 rounded-full border border-line px-2 py-1 text-xs">{t('pOldRate')}</span>}
    </span>
  );
}