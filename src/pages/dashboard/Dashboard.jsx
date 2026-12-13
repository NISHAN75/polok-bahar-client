import { ChartColumn } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatNumber } from '../../utils/format.js';

// Placeholder figures, not market rates.
const rates = [['22K', 200000], ['21K', 190000], ['18K', 164000], ['traditional', 135000]];
const stats = [['todaySales', 250000], ['stock', 120], ['activePawn', 18], ['due', 85000]];

export default function Dashboard() {
  const { t, language } = useLanguage();
  const n = (value) => formatNumber(value, language);
  const columns = ['invoice', 'item', 'amount'].map((key) => ({ key, label: t(key) }));
  const rows = [
    { id: 1, invoice: 'PB-0002', item: t('necklace'), amount: n(185000) },
    { id: 2, invoice: 'PB-0001', item: t('ring'), amount: n(65000) },
  ];
  return (
    <PageContainer>
      <PageHeader title={t('dashboard')} subtitle={t('sample')} />
      <section className="rounded-xl bg-sidebar p-5 text-on-dark">
        <h2 className="font-semibold text-accent">{t('goldRate')} <span className="text-sm font-normal text-on-dark-muted">({t('perBhori')})</span></h2>
        <dl className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
          {rates.map(([karat, value]) => (
            <div key={karat} className="border-l-2 border-accent pl-3">
              <dt className="text-sm text-on-dark-muted">{karat === 'traditional' ? t(karat) : karat}</dt>
              <dd className="text-xl font-bold sm:text-2xl">{n(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([key, value]) => (
          <Card key={key}><p className="text-sm text-muted">{t(key)}</p><p className="mt-1 text-2xl font-bold">{n(value)}</p></Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {['salesChart', 'stockChart'].map((key) => (
          <Card key={key} title={t(key)}><div className="rounded-lg border border-dashed border-line-strong"><EmptyState icon={ChartColumn} title={t('chartSoon')} /></div></Card>
        ))}
      </div>
      <Card title={t('recent')}><Table columns={columns} rows={rows} /></Card>
    </PageContainer>
  );
}
