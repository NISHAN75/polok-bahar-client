import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getReport } from '../../services/accounting.service.js';
import { money } from '../../utils/money.js';
import { control, State } from '../inventory/shared.jsx';
import { todayDhaka } from '../pawn/pawnSchema.js';
import { dmy } from '../pawn/pawnUtils.js';
import EntrySection from './EntrySection.jsx';

const TABS = ['profit', 'ledger', 'income', 'expense', 'bank'];

const Box = ({ label, value }) => (
  <Card>
    <p className="text-xs text-muted">{label}</p>
    <p className="text-lg font-bold">{value}</p>
  </Card>
);
const Line = ({ label, value, strong }) => (
  <div className={`flex justify-between gap-4 py-1 text-sm ${strong ? 'border-t border-line text-base font-bold' : ''}`}><span>{label}</span><span>{value}</span></div>
);

export default function Accounting() {
  const { t, language } = useLanguage();
  const [tab, setTab] = useState('profit');
  const [range, setRange] = useState({ from: `${todayDhaka().slice(0, 7)}-01`, to: todayDhaka() });
  const [account, setAccount] = useState('');
  const valid = range.from && range.to && range.from <= range.to;
  const query = useQuery({ queryKey: ['accounting', 'report', range, account], queryFn: () => getReport({ ...range, account }), enabled: Boolean(valid), placeholderData: keepPreviousData, retry: false });
  const data = query.data;
  const m = (value) => money(value, language);
  const changeDate = (key) => (event) => setRange((r) => ({ ...r, [key]: event.target.value }));

  return (
    <PageContainer>
      <PageHeader title={t('accounting')} />
      <div className="flex flex-wrap gap-2">
        {TABS.map((key) => <Button key={key} variant={tab === key ? undefined : 'secondary'} onClick={() => setTab(key)}>{t(`accTab_${key}`)}</Button>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input type="date" label={t('accFromDate')} value={range.from} onChange={changeDate('from')} />
        <Input type="date" label={t('accToDate')} value={range.to} onChange={changeDate('to')} />
      </div>
      {!valid ? <p role="alert" className="text-sm text-danger">{t('accBadRange')}</p> : (
        <>
          {(tab === 'income' || tab === 'expense') && <EntrySection key={tab} type={tab} range={range} />}
          {(tab === 'profit' || tab === 'ledger' || tab === 'bank') && (
            <State query={query}>
              {data && (
                <div className="space-y-4">
                  {tab === 'profit' && <Profit pl={data.profitAndLoss} m={m} t={t} />}
                  {tab === 'bank' && (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Box label={t('acc_cash')} value={m(data.balances.cash)} />
                      <Box label={t('acc_bank')} value={m(data.balances.bank)} />
                      <Box label={t('accTotal')} value={m(data.balances.total)} />
                    </div>
                  )}
                  {tab === 'ledger' && <Ledger ledger={data.ledger} account={account} setAccount={setAccount} m={m} t={t} />}
                </div>
              )}
            </State>
          )}
          {tab === 'bank' && (
            <>
              <EntrySection type="transfer" range={range} />
              <EntrySection type="opening" range={range} />
            </>
          )}
        </>
      )}
    </PageContainer>
  );
}

export function Profit({ pl, m, t }) {
  return (
    <Card>
      <Line label={t('accSales')} value={m(pl.sales)} />
      <Line label={t('accGoodsCost')} value={`− ${m(pl.goodsCost)}`} />
      <Line label={t('accGross')} value={m(pl.grossProfit)} strong />
      <Line label={t('accInterest1')} value={m(pl.interest1)} />
      <Line label={t('accInterest2')} value={m(pl.interest2)} />
      <Line label={t('accOtherIncome')} value={m(pl.otherIncome)} />
      {pl.incomeByCategory.map((c) => <Line key={c.category} label={`· ${c.category}`} value={m(c.amount)} />)}
      <Line label={t('acc_expense')} value={`− ${m(pl.expense)}`} />
      {pl.expenseByCategory.map((c) => <Line key={c.category} label={`· ${c.category}`} value={m(c.amount)} />)}
      <Line label={t('accNet')} value={m(pl.netProfit)} strong />
      {pl.unknownCostItems > 0 && <p role="alert" className="mt-2 text-sm text-danger">{t('accUnknownCost')} {pl.unknownCostItems}</p>}
    </Card>
  );
}

function Ledger({ ledger, account, setAccount, m, t }) {
  const rows = ledger.rows.map((r, i) => ({
    id: i,
    date: dmy(r.date),
    what: `${t(`accKind_${r.kind}`)}${r.book ? ` (${r.book})` : ''}`,
    detail: [r.ref, r.category, r.note].filter(Boolean).join(' · '),
    account: t(`acc_${r.account}`),
    in: r.amount > 0 ? m(r.amount) : '',
    out: r.amount < 0 ? m(-r.amount) : '',
    balance: m(r.balance),
  }));
  const columns = [['date', 'accDate'], ['what', 'accWhat'], ['detail', 'accDetail'], ['account', 'accAccount'], ['in', 'accIn'], ['out', 'accOut'], ['balance', 'accBalance']]
    .map(([key, label]) => ({ key, label: t(label) }));

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <select className={control} value={account} onChange={(e) => setAccount(e.target.value)} aria-label={t('accAccount')}>
          <option value="">{t('all')}</option>
          <option value="cash">{t('acc_cash')}</option>
          <option value="bank">{t('acc_bank')}</option>
        </select>
        <p className="text-sm">{t('accStart')}: <strong>{m(ledger.opening)}</strong> · {t('accIn')}: <strong>{m(ledger.moneyIn)}</strong> · {t('accOut')}: <strong>{m(ledger.moneyOut)}</strong> · {t('accEnd')}: <strong>{m(ledger.closing)}</strong></p>
      </div>
      {rows.length ? <Table columns={columns} rows={rows} /> : <p className="text-sm text-muted">{t('accNoRows')}</p>}
    </Card>
  );
}
