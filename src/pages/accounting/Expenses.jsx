import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { expenseApi } from '../../services/accounting.service.js';
import { money } from '../../utils/money.js';
import { todayDhaka } from '../pawn/pawnSchema.js';
import EntrySection from './EntrySection.jsx';

const PERMISSION = 'expenses:manage';

export default function Expenses() {
  const { t, language } = useLanguage();
  const [range, setRange] = useState({ from: `${todayDhaka().slice(0, 7)}-01`, to: todayDhaka() });
  const valid = range.from && range.to && range.from <= range.to;
  // Same key as the list below, so both read one request.
  const query = useQuery({ queryKey: ['accounting', 'entries', 'expense', range, PERMISSION], queryFn: () => expenseApi.list(range), enabled: Boolean(valid), retry: false });
  const changeDate = (key) => (event) => setRange((r) => ({ ...r, [key]: event.target.value }));

  // Added in whole paisa; cancelled entries do not count.
  const byCategory = {};
  let total = 0;
  for (const entry of query.data ?? []) {
    if (entry.cancelled) continue;
    const paisa = Math.round(entry.amount * 100);
    byCategory[entry.category] = (byCategory[entry.category] ?? 0) + paisa;
    total += paisa;
  }

  return (
    <PageContainer>
      <PageHeader title={t('expenses')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input type="date" label={t('accFromDate')} value={range.from} onChange={changeDate('from')} />
        <Input type="date" label={t('accToDate')} value={range.to} onChange={changeDate('to')} />
      </div>
      {!valid ? <p role="alert" className="text-sm text-danger">{t('accBadRange')}</p> : (
        <>
          {query.data && (
            <div className="grid gap-3 sm:grid-cols-4">
              {[[t('accTotal'), total], ...Object.entries(byCategory).sort((a, b) => b[1] - a[1])].map(([label, paisa], i) => (
                <Card key={i ? `category-${label}` : 'total'}>
                  <p className="text-xs text-muted">{label}</p>
                  <p className="text-lg font-bold">{money(paisa / 100, language)}</p>
                </Card>
              ))}
            </div>
          )}
          <EntrySection type="expense" range={range} source={expenseApi} permission={PERMISSION} />
        </>
      )}
    </PageContainer>
  );
}
