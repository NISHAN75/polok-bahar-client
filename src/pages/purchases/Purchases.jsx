import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listPurchases, listSuppliers } from '../../services/purchase.service.js';
import { money } from '../../utils/money.js';
import { control, Pager, State, Weight } from '../inventory/shared.jsx';
import { STATUS } from './common.jsx';

export function PurchaseList({ supplierId }) {
  const { t, language } = useLanguage();
  const [filters, setFilters] = useState({ search: '', supplier: supplierId ?? '', status: '', from: '', to: '', page: 1 });
  const query = useQuery({ queryKey: ['purchases', filters], queryFn: () => listPurchases(filters), placeholderData: keepPreviousData, retry: false });
  const suppliers = useQuery({ queryKey: ['suppliers', 'all'], queryFn: () => listSuppliers({ limit: 100 }), enabled: !supplierId, retry: false });
  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));
  const summary = query.data?.summary;
  const rows = (query.data?.data ?? []).map((p) => ({ id: p._id, no: <Link className="text-primary-dark underline" to={`/purchases/${p._id}`}>{p.invoiceNo ?? t('purDraft')}</Link>, date: p.date, supplier: p.supplier, total: money(p.grandTotal, language), status: t(STATUS[p.status]) }));
  const columns = [['no', 'purNumber'], ['date', 'purDate'], ['supplier', 'purSupplier'], ['total', 'purGrand'], ['status', 'status']].map(([key, label]) => ({ key, label: t(label) }));
  return (
    <>
      {summary && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Card title={t('purCount')}>{summary.count}</Card>
          <Card title={t('purGrand')}>{money(summary.amount, language)}</Card>
          <Card title={t('purWeight')}><Weight value={summary.weight} /></Card>
          <Card title={t('silverWeight')}><Weight value={summary.silverWeight} /></Card>
        </div>
      )}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={control} maxLength={80} value={filters.search} onChange={set('search')} placeholder={t('purSearch')} aria-label={t('purSearch')} />
          {!supplierId && (
            <select className={control} value={filters.supplier} onChange={set('supplier')} aria-label={t('purSupplier')}>
              <option value="">{t('purAllSuppliers')}</option>
              {suppliers.data?.data.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          )}
          <select className={control} value={filters.status} onChange={set('status')} aria-label={t('status')}>
            <option value="">{t('all')}</option>
            {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
          <input type="date" className={control} value={filters.from} onChange={set('from')} aria-label={t('invFrom')} />
          <input type="date" className={control} value={filters.to} onChange={set('to')} aria-label={t('invTo')} />
        </div>
        <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
        <Pager page={filters.page} pages={query.data?.pagination.pages} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </Card>
    </>
  );
}

export default function Purchases() {
  const { t } = useLanguage();
  const { user } = useAuth();
  return (
    <PageContainer>
      <PageHeader title={t('purchases')} actions={user.permissions.includes('purchases:manage') && <Link className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary" to="/purchases/new">{t('purNew')}</Link>} />
      <PurchaseList />
    </PageContainer>
  );
}
