import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useShopName } from '../../hooks/useSettings.js';
import { getReport as getAccounts } from '../../services/accounting.service.js';
import { getReport } from '../../services/report.service.js';
import { money } from '../../utils/money.js';
import { downloadCsv } from '../../utils/salesReport.js';
import { Profit } from '../accounting/Accounting.jsx';
import { State } from '../inventory/shared.jsx';
import { todayDhaka } from '../pawn/pawnSchema.js';
import { dmy } from '../pawn/pawnUtils.js';
import SalesReports from '../salesReports/SalesReports.jsx';

const TYPES = [
  ['sales', 'sales:reports'], ['purchases'], ['pawn'], ['stock'], ['expenses'], ['profit', 'accounting:view'],
];

export default function Reports() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const shopName = useShopName();
  const types = TYPES.filter(([, permission]) => !permission || user.permissions.includes(permission)).map(([key]) => key);
  const [type, setType] = useState(types[0]);
  const [range, setRange] = useState({ from: `${todayDhaka().slice(0, 7)}-01`, to: todayDhaka() });
  const valid = range.from && range.to && range.from <= range.to;
  const query = useQuery({ queryKey: ['report', type, range], queryFn: () => getReport({ type, ...range }), enabled: Boolean(valid) && type !== 'sales' && type !== 'profit', staleTime: 0, retry: false });
  const data = query.data;
  const changeDate = (key) => (event) => setRange((r) => ({ ...r, [key]: event.target.value }));
  const show = (value, kind) => (kind === 'money' ? money(value, language) : kind === 'date' ? dmy(value) : value);
  const label = (key) => t(`rep_${key}`);
  const period = type === 'stock' ? dmy(data?.asOf ?? todayDhaka()) : `${dmy(range.from)} – ${dmy(range.to)}`;

  const exportCsv = () => downloadCsv(`${type}-${range.from}-${range.to}.csv`, [
    data.columns.map((c) => label(c.key)),
    ...data.rows.map((row) => data.columns.map((c) => row[c.key])),
    [],
    ...data.totals.map((item) => [label(item.key), item.value]),
  ]);

  const profit = useQuery({ queryKey: ['accounting', 'report', range, ''], queryFn: () => getAccounts({ ...range, account: '' }), enabled: Boolean(valid) && type === 'profit', staleTime: 0, retry: false });

  const menu = (
    <div className="flex flex-wrap gap-2">
      {types.map((key) => <Button key={key} variant={type === key ? 'primary' : 'secondary'} aria-pressed={type === key} onClick={() => setType(key)}>{t(`repType_${key}`)}</Button>)}
    </div>
  );
  if (type === 'sales') return <SalesReports menu={menu} />;

  return (
    <PageContainer>
      <PageHeader title={t('reports')} actions={(type === 'profit' ? profit.data : data?.rows) && (
        <div className="flex gap-2">
          {type !== 'profit' && <Button variant="secondary" onClick={exportCsv}>{t('repExport')}</Button>}
          <Button onClick={() => window.print()}>{t('sr_print')}</Button>
        </div>
      )} />
      {menu}
      {type !== 'stock' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Input type="date" label={t('accFromDate')} value={range.from} onChange={changeDate('from')} />
          <Input type="date" label={t('accToDate')} value={range.to} onChange={changeDate('to')} />
        </div>
      )}
      {type === 'pawn' && <p className="text-sm text-muted">{t('repPawnHint')}</p>}
      {!valid ? <p role="alert" className="text-sm text-danger">{t('accBadRange')}</p> : type === 'profit' ? (
        <State query={profit}>
          {profit.data && (
            <div className="print-area space-y-4">
              <h2 className="font-semibold">{shopName} · {t('repType_profit')} · {period}</h2>
              <Profit pl={profit.data.profitAndLoss} m={(value) => money(value, language)} t={t} />
            </div>
          )}
        </State>
      ) : (
        <State query={query}>
          {data && (
            <div className="print-area space-y-4">
              <h2 className="font-semibold">{shopName} · {t(`repType_${type}`)} · {period}</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {data.totals.map((item) => (
                  <Card key={item.key}>
                    <p className="text-xs text-muted">{label(item.key)}</p>
                    <p className="text-lg font-bold">{show(item.value, item.kind)}</p>
                  </Card>
                ))}
              </div>
              <Card>
                {data.rows.length ? (
                  <Table
                    columns={data.columns.map((c) => ({ key: c.key, label: label(c.key) }))}
                    rows={data.rows.map((row, i) => ({ id: i, ...Object.fromEntries(data.columns.map((c) => [c.key, show(row[c.key], c.kind)])) }))}
                  />
                ) : <p className="text-sm text-muted">{t('accNoRows')}</p>}
              </Card>
            </div>
          )}
        </State>
      )}
    </PageContainer>
  );
}
