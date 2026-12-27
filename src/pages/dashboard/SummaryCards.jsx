import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatNumber } from '../../utils/format.js';
import { money } from '../../utils/money.js';
import { Weight } from '../inventory/shared.jsx';

function Stat({ label, value, note, to }) {
  const body = (
    <Card>
      <p className="text-sm text-muted">{label}</p>
      <div className="mt-1 break-words text-xl font-bold sm:text-2xl">{value}</div>
      {note && <div className="mt-1 text-sm text-muted">{note}</div>}
    </Card>
  );
  return to ? <Link to={to} className="min-w-0">{body}</Link> : <div className="min-w-0">{body}</div>;
}

// A card exists only when the server sent its figure.
export default function SummaryCards({ data, period, periodLabel }) {
  const { t, language } = useLanguage();
  const n = (value) => formatNumber(value, language);
  const { sales, inventory } = data;
  const grid = 'grid grid-cols-2 gap-3 xl:grid-cols-4';
  const sold = (label, row) => (
    <>
      <Stat label={`${label}: ${t('dashAmount')}`} value={money(row.amount, language)} />
      <Stat label={`${label}: ${t('dashInvoices')}`} value={n(row.invoices)} />
    </>
  );
  const showPeriod = sales && !['today', 'month'].includes(period);
  const counts = [['activeProducts', 'dashProducts', '/products'], ['categories', 'dashCategories', '/categories'], ['activeEmployees', 'dashEmployees', '/employees']].filter(([key]) => data[key] !== undefined);

  return (
    <>
      {sales && (
        <section className={grid} aria-label={t('dashSales')}>
          {sold(t('dashToday'), sales.today)}
          {sold(t('dashMonth'), sales.month)}
          {showPeriod && sold(periodLabel, sales.selected)}
        </section>
      )}
      {inventory && (
        <section className={grid} aria-label={t('dashInventory')}>
          <Stat label={t('dashPieces')} value={n(inventory.available.pieces)} to="/inventory" />
          <Stat label={t('dashWeight')} value={<div className="text-base"><Weight value={inventory.available} /></div>} />
          <Stat label={`${t('dashPieces')} (${t('metal_silver')})`} value={n(inventory.silver.available.pieces)} to="/inventory" />
          <Stat label={t('silverWeight')} value={<div className="text-base"><Weight value={inventory.silver.available} /></div>} />
          {[['stockIn', 'dashIn'], ['stockOut', 'dashOut']].map(([key, label]) => (
            <Stat key={key} label={`${t(label)} (${periodLabel})`} value={n(inventory[key].pieces)} note={<Weight value={inventory[key]} />} />
          ))}
          {[['stockIn', 'dashIn'], ['stockOut', 'dashOut']].map(([key, label]) => (
            <Stat key={`silver-${key}`} label={`${t(label)} ${t('metal_silver')} (${periodLabel})`} value={n(inventory.silver[key].pieces)} note={<Weight value={inventory.silver[key]} />} />
          ))}
        </section>
      )}
      {counts.length > 0 && (
        <section className={grid} aria-label={t('dashBusiness')}>
          {counts.map(([key, label, to]) => <Stat key={key} label={t(label)} value={n(data[key])} to={to} />)}
        </section>
      )}
    </>
  );
}
