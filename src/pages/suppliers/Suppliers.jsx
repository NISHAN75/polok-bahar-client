import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listSuppliers } from '../../services/purchase.service.js';
import { control, Pager, State } from '../inventory/shared.jsx';
import SupplierForm from './SupplierForm.jsx';

export default function Suppliers() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const query = useQuery({ queryKey: ['suppliers', filters], queryFn: () => listSuppliers(filters), placeholderData: keepPreviousData, retry: false });
  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));
  const rows = (query.data?.data ?? []).map((s) => ({ id: s._id, name: <Link className="text-primary-dark underline" to={`/suppliers/${s._id}`}>{s.name}</Link>, mobile: s.mobile, company: s.company || '-', status: t(s.isActive ? 'supActive' : 'supInactive') }));
  const columns = [['name', 'supName'], ['mobile', 'supMobile'], ['company', 'supCompany'], ['status', 'status']].map(([key, label]) => ({ key, label: t(label) }));
  return (
    <PageContainer>
      <PageHeader title={t('suppliers')} actions={user.permissions.includes('suppliers:manage') && <Button onClick={() => { setSaved(false); setAdding(true); }}>{t('supNew')}</Button>} />
      {saved && <p role="status" className="rounded-lg bg-tint p-2 text-sm">{t('purSaved')}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={control} maxLength={80} value={filters.search} onChange={set('search')} placeholder={t('supName')} aria-label={t('supName')} />
          <select className={control} value={filters.status} onChange={set('status')} aria-label={t('status')}>
            <option value="">{t('all')}</option><option value="active">{t('supActive')}</option><option value="inactive">{t('supInactive')}</option>
          </select>
        </div>
        <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
        <Pager page={filters.page} pages={query.data?.pagination.pages} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </Card>
      {adding && <SupplierForm onClose={(ok) => { setAdding(false); setSaved(!!ok); }} />}
    </PageContainer>
  );
}
