import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useShopName } from '../../hooks/useSettings.js';
import { getOverview, getSalesReport } from '../../services/salesReport.service.js';
import { formatNumber } from '../../utils/format.js';
import { money } from '../../utils/money.js';
import { downloadCsv, presetRange, PRESETS } from '../../utils/salesReport.js';
import { Pager, Weight } from '../inventory/shared.jsx';
import { todayDhaka } from '../pawn/pawnSchema.js';
import { dmy } from '../pawn/pawnUtils.js';
import { REPORTS } from './columns.js';
import SalesChart from './SalesChart.jsx';

const dhakaDay = (value) => (value ? new Date(value).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }) : '');
const WEIGHT_PARTS = ['vori', 'ana', 'roti', 'point', 'grams'];

// Shown inside the Reports page. "menu" is that page's row of report types.
export default function SalesReports({ menu }) {
  const { t, language } = useLanguage();
  const shopName = useShopName();
  const [preset, setPreset] = useState('month');
  const [range, setRange] = useState(() => presetRange('month', todayDhaka()));
  const [tab, setTab] = useState('daily');
  const [page, setPage] = useState(1);
  const [printRows, setPrintRows] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const valid = Boolean(range.from && range.to && range.from <= range.to);

  const overview = useQuery({ queryKey: ['sales-report', 'overview', range], queryFn: () => getOverview(range), enabled: valid, staleTime: 0, retry: false });
  const report = useQuery({
    queryKey: ['sales-report', tab, range, page],
    queryFn: () => getSalesReport(tab, { ...range, page }),
    enabled: valid, staleTime: 0, retry: false,
    // Keep the old page while the next one loads, but never show one report's rows under another report.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tab ? keepPreviousData(previous) : undefined),
  });

  // Print after the full list is on the page, then go back to the paged view.
  useEffect(() => {
    if (!printRows) return;
    window.print();
    setPrintRows(null);
  }, [printRows]);

  const choose = (key) => {
    setPreset(key);
    setPage(1);
    if (key !== 'custom') setRange(presetRange(key, todayDhaka()));
  };
  const changeDate = (key) => (event) => { setPage(1); setRange((r) => ({ ...r, [key]: event.target.value })); };

  const text = (row, key, kind) => {
    const value = row[key];
    if (kind === 'metal') return t(`metal_${value ?? 'gold'}`);
    if (kind === 'name') return value?.[language] || value?.en || t('sr_noCategory');
    if (kind === 'date') return dmy(value);
    if (kind === 'month') return `${value.slice(5)}/${value.slice(0, 4)}`;
    if (kind === 'time') return value ? dmy(dhakaDay(value)) : '—';
    return value || value === 0 ? value : '—';
  };
  const show = (row, key, kind) => {
    if (kind === 'money') return money(row[key], language);
    if (kind === 'number') return formatNumber(row[key], language);
    if (kind === 'weight') return <Weight value={row[key]} />;
    if (kind === 'invoice') return <Link className="text-primary-dark underline" to={`/sales/${row._id}`}>{row[key]}</Link>;
    return text(row, key, kind);
  };

  // Export and print use every row of the chosen dates, not only the page on screen.
  const withAllRows = async (use) => {
    setBusy(true);
    setFailed(false);
    try {
      const result = await getSalesReport(tab, { ...range, all: 1 });
      if (result.truncated) window.alert(t('sr_truncated'));
      use(result.data);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  const exportCsv = () => withAllRows((rows) => {
    const columns = REPORTS[tab];
    const header = columns.flatMap(([key, kind]) => (kind === 'weight' ? WEIGHT_PARTS.map((unit) => (unit === 'grams' ? t('sr_grams') : t(`u_${unit}`))) : [t(`sr_${key}`)]));
    const lines = rows.map((row) => columns.flatMap(([key, kind]) => {
      if (kind === 'weight') return WEIGHT_PARTS.map((unit) => row[key][unit]);
      return [kind === 'money' || kind === 'number' ? row[key] : kind === 'invoice' ? row[key] : text(row, key, kind)];
    }));
    downloadCsv(`sales-${tab}-${range.from}-to-${range.to}.csv`, [header, ...lines]);
  });

  const columns = REPORTS[tab];
  const rows = printRows ?? report.data?.data ?? [];
  const sum = overview.data;
  const cards = sum && [
    ['amount', money(sum.amount, language)],
    ['invoices', formatNumber(sum.invoices, language)],
    ['items', formatNumber(sum.items, language)],
    ['weight', <Weight key="w" value={sum.weight} />],
    ['silverWeight', <Weight key="s" value={sum.silverWeight} />],
    ['average', money(sum.average, language)],
    ['cancelledCount', formatNumber(sum.cancelled, language)],
  ];
  const retry = <Button variant="secondary" onClick={() => { overview.refetch(); report.refetch(); }}>{t('retest')}</Button>;

  return (
    <PageContainer>
      <PageHeader title={t('reports')} actions={(
        <div className="flex gap-2">
          <Button variant="secondary" disabled={!valid || busy} onClick={exportCsv}>{t('sr_export')}</Button>
          <Button disabled={!valid || busy} onClick={() => withAllRows(setPrintRows)}>{t('sr_print')}</Button>
        </div>
      )} />
      {menu}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((key) => <Button key={key} variant={preset === key ? 'primary' : 'secondary'} aria-pressed={preset === key} onClick={() => choose(key)}>{t(`sr_${key}`)}</Button>)}
      </div>
      {preset === 'custom' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Input type="date" label={t('accFromDate')} value={range.from} onChange={changeDate('from')} />
          <Input type="date" label={t('accToDate')} value={range.to} onChange={changeDate('to')} />
        </div>
      )}
      {failed && <p role="alert" className="text-sm text-danger">{t('sr_error')}</p>}
      {!valid ? <p role="alert" className="text-sm text-danger">{t('accBadRange')}</p> : (
        <div className="print-area space-y-4">
          <p className="font-semibold">{shopName} · {t('sr_title')} · {dmy(range.from)} – {dmy(range.to)}</p>
          {overview.isError ? <EmptyState title={t('sr_error')} action={retry} /> : !cards ? <Loading /> : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map(([key, value]) => (
                <Card key={key}>
                  <p className="text-xs text-muted">{t(`sr_${key}`)}</p>
                  <div className="text-lg font-bold">{value}</div>
                </Card>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2 print:hidden">
            {Object.keys(REPORTS).map((key) => <Button key={key} variant={tab === key ? 'primary' : 'secondary'} aria-pressed={tab === key} onClick={() => { setTab(key); setPage(1); }}>{t(`sr_tab_${key}`)}</Button>)}
          </div>
          <Card>
            <h2 className="mb-2 font-semibold">{t(`sr_tab_${tab}`)}</h2>
            {report.isError ? <EmptyState title={t('sr_error')} action={retry} /> : report.isPending ? <Loading /> : !rows.length ? <EmptyState title={t('sr_empty')} /> : (
              <div className="space-y-4">
                {report.data.chart?.length > 0 && <SalesChart points={report.data.chart} label={t(`sr_tab_${tab}`)} format={(v) => money(v, language)} />}
                <Table
                  columns={columns.map(([key]) => ({ key, label: t(`sr_${key}`) }))}
                  rows={rows.map((row, i) => ({ id: i, ...Object.fromEntries(columns.map(([key, kind]) => [key, show(row, key, kind)])) }))}
                />
                {!printRows && <div className="print:hidden"><Pager page={page} pages={report.data.pagination.pages} onPage={setPage} /></div>}
              </div>
            )}
          </Card>
        </div>
      )}
    </PageContainer>
  );
}
