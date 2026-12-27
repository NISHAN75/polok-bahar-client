import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { entryApi } from '../../services/accounting.service.js';
import { money } from '../../utils/money.js';
import { control, State } from '../inventory/shared.jsx';
import { todayDhaka } from '../pawn/pawnSchema.js';
import { dmy } from '../pawn/pawnUtils.js';
import { ErrorText } from '../purchases/common.jsx';

const CATEGORIES = {
  income: ['Repair charge', 'Making charge', 'Other'],
  expense: ['Rent', 'Salary', 'Electricity', 'Transport', 'Food', 'Other'],
};

// The form and list for one kind of hand-typed entry: income, expense, transfer or opening balance.
export default function EntrySection({ type, range, source = entryApi, permission = 'accounting:manage' }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const client = useQueryClient();
  const empty = { date: todayDhaka(), account: 'cash', category: '', amount: '', note: '' };
  const [form, setForm] = useState(empty);
  const [invalid, setInvalid] = useState(false);
  const change = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));
  const canManage = user.permissions.includes(permission);
  const hasCategory = type === 'income' || type === 'expense';

  const query = useQuery({ queryKey: ['accounting', 'entries', type, range, permission], queryFn: () => source.list({ type, from: range.from, to: range.to }), retry: false });
  const refresh = () => client.invalidateQueries({ queryKey: ['accounting'] });
  const save = useMutation({ mutationFn: source.create, onSuccess: () => { setForm(empty); refresh(); } });
  const cancel = useMutation({ mutationFn: source.cancel, onSuccess: refresh });

  const submit = (event) => {
    event.preventDefault();
    const ok = /^\d{1,11}(\.\d{1,2})?$/.test(form.amount) && Number(form.amount) > 0 && (!hasCategory || form.category.trim());
    setInvalid(!ok);
    if (ok) save.mutate({ ...form, type, amount: Number(form.amount) });
  };
  const askCancel = (id) => {
    const reason = window.prompt(t('accCancelReason'))?.trim();
    if (reason) cancel.mutate({ id, reason });
  };

  const rows = (query.data ?? []).map((e) => ({
    id: e._id,
    date: dmy(e.date),
    account: type === 'transfer' ? `${t(`acc_${e.account}`)} → ${t(`acc_${e.account === 'cash' ? 'bank' : 'cash'}`)}` : t(`acc_${e.account}`),
    category: e.category,
    amount: money(e.amount, language),
    note: e.cancelled ? `${t('accCancelled')}: ${e.cancelReason}` : e.note,
    action: !e.cancelled && canManage && <button type="button" className="text-danger underline" onClick={() => askCancel(e._id)}>{t('cancel')}</button>,
  }));
  const columns = [['date', 'accDate'], ['account', 'accAccount'], ...(hasCategory ? [['category', 'accCategory']] : []), ['amount', 'accAmount'], ['note', 'accNote'], ['action', 'accAction']]
    .map(([key, label]) => ({ key, label: t(label) }));

  return (
    <Card>
      <h3 className="mb-3 font-semibold">{t(`acc_${type}`)}</h3>
      {canManage && (
        <form noValidate className="mb-4 grid gap-3 sm:grid-cols-3" onSubmit={submit}>
          <Input type="date" label={t('accDate')} max={todayDhaka()} value={form.date} onChange={change('date')} />
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor={`${type}-account`}>{t(type === 'transfer' ? 'accFrom' : 'accAccount')}</label>
            <select id={`${type}-account`} className={`${control} w-full`} value={form.account} onChange={change('account')}>
              <option value="cash">{t('acc_cash')}</option>
              <option value="bank">{t('acc_bank')}</option>
            </select>
          </div>
          {hasCategory && (
            <div>
              <Input label={t('accCategory')} maxLength={60} list={`${type}-categories`} value={form.category} onChange={change('category')} />
              <datalist id={`${type}-categories`}>{CATEGORIES[type].map((c) => <option key={c} value={c} />)}</datalist>
            </div>
          )}
          <Input inputMode="decimal" label={t('accAmount')} value={form.amount} onChange={change('amount')} />
          <Input label={t('accNote')} maxLength={300} value={form.note} onChange={change('note')} />
          <div className="self-end"><Button type="submit" disabled={save.isPending}>{t('save')}</Button></div>
          {invalid && <p role="alert" className="text-sm text-danger sm:col-span-3">{t('accInvalid')}</p>}
        </form>
      )}
      <ErrorText error={save.error ?? cancel.error} />
      <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
    </Card>
  );
}
