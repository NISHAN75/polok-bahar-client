import { useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatNumber } from '../../utils/format.js';
import { money } from '../../utils/money.js';
import SalesChart from '../salesReports/SalesChart.jsx';
import { Panel, Toggle, usePanel } from './shared.jsx';

export function SalesTrend() {
  const { t, language } = useLanguage();
  const [range, setRange] = useState('7d');
  const query = usePanel('sales-trend', { range });
  const n = (value) => formatNumber(value, language);
  return (
    <Card title={t('dashTrend')}>
      <Toggle label={t('dashTrend')} value={range} onChange={setRange} options={[['7d', 'dash7d'], ['30d', 'dash30d'], ['12m', 'dash12m']]} />
      <div className="mt-3">
        <Panel query={query} height="h-48">
          {(rows) => (rows.some((r) => r.invoices) ? (
            <>
              <SalesChart latest label={t('dashTrend')} format={(v) => money(v, language)} points={rows.map((r) => ({ ...r, count: n(r.invoices) }))} />
              <p className="mt-2 text-sm">
                {t('dashAmount')}: <b>{money(rows.reduce((sum, r) => sum + Math.round(r.amount * 100), 0) / 100, language)}</b> · {t('dashInvoices')}: <b>{n(rows.reduce((sum, r) => sum + r.invoices, 0))}</b>
              </p>
              <p className="text-xs text-muted">{t('dashBarNote')}</p>
            </>
          ) : <p className="py-8 text-center text-sm text-muted">{t('dashNoSales')}</p>)}
        </Panel>
      </div>
    </Card>
  );
}

export function CategorySales({ period, periodLabel }) {
  const { t, language } = useLanguage();
  const query = usePanel('category-sales', { period });
  return (
    <Card title={`${t('dashByCategory')} (${periodLabel})`}>
      <Panel query={query} height="h-48">
        {(rows) => {
          if (!rows.length) return <p className="py-8 text-center text-sm text-muted">{t('dashNoSales')}</p>;
          const max = Math.max(...rows.map((r) => r.amount), 1);
          return (
            <ul className="space-y-3">
              {rows.map((r, i) => (
                <li key={i} className="text-sm">
                  <p className="flex flex-wrap justify-between gap-x-3">
                    <span className="font-medium">{r.category?.[language] ?? '-'}{r.metal === 'silver' && ` (${t('metal_silver')})`}</span>
                    <span>{money(r.amount, language)} · {formatNumber(r.pieces, language)} {t('dashPcs')}</span>
                  </p>
                  <div className="mt-1 h-2 rounded bg-tint"><div className="h-2 rounded bg-primary" style={{ width: `${(r.amount / max) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          );
        }}
      </Panel>
    </Card>
  );
}
