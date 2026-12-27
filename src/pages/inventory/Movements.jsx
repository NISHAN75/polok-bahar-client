import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { usePurityLabel } from '../../components/common/Metal.jsx';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listMovements } from '../../services/inventory.service.js';
import { formatNumber } from '../../utils/format.js';
import { control, Pager, State, Weight } from './shared.jsx';

export default function Movements({ filters }) {
  const purityLabel = usePurityLabel();
  const { t, language } = useLanguage();
  const [own, setOwn] = useState({ type: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [filters, own]);
  const params = { ...filters, ...own, page, limit: 10 };
  const query = useQuery({ queryKey: ['inventory', 'movements', params], queryFn: () => listMovements(params), placeholderData: keepPreviousData, retry: false });
  const change = (patch) => setOwn((value) => ({ ...value, ...patch }));
  const date = (value) => new Date(value).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' });
  const status = (value, fallback) => t(value ? `st_${value}` : fallback);

  const columns = [['date', 'invDate'], ['name', 'invProduct'], ['type', 'invType'], ['weight', 'invWeightCol'], ['status', 'status'], ['by', 'invBy'], ['note', 'invNote']]
    .map(([key, label]) => ({ key, label: t(label) }));
  const rows = (query.data?.data ?? []).map((m) => ({
    id: m._id,
    date: date(m.createdAt),
    name: <span>{m.productName[language]} #{formatNumber(m.serial, language)}<span className="block text-xs text-muted">{m.sku} · {purityLabel(m.metal, m.purity)}</span></span>,
    type: t(`invType_${m.type}`),
    weight: m.type === 'ADJUST' ? <Weight value={m.change} sign={m.change.sign} /> : <Weight value={m.net} />,
    status: `${status(m.fromStatus, 'invNew')} → ${status(m.toStatus, 'invRemoved')}`,
    by: m.performedBy,
    note: <span className="block min-w-40 whitespace-normal">{m.note || '-'}</span>,
  }));

  return (
    <Card title={t('invHistory')}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select value={own.type} aria-label={t('invType')} onChange={(e) => change({ type: e.target.value })} className={control}>
          <option value="">{t('invAllTypes')}</option>
          {['IN', 'OUT', 'ADJUST', 'CHANGE'].map((type) => <option key={type} value={type}>{t(`invType_${type}`)}</option>)}
        </select>
        {[['from', 'invFrom'], ['to', 'invTo']].map(([key, label]) => (
          <label key={key} className="flex items-center gap-1 text-sm">{t(label)}
            <input type="date" value={own[key]} onChange={(e) => change({ [key]: e.target.value })} className={control} />
          </label>
        ))}
      </div>
      <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
      <Pager page={page} pages={query.data?.pagination.pages} onPage={setPage} />
    </Card>
  );
}