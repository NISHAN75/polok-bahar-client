import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ImageOff } from 'lucide-react';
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
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const query = useQuery({ queryKey: ['suppliers', filters], queryFn: () => listSuppliers(filters), placeholderData: keepPreviousData, retry: false });
  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));
  const { page = 1, limit = 20 } = query.data?.pagination ?? {};
  const rows = (query.data?.data ?? []).map((s, index) => ({ id: s._id, serial: ((page - 1) * limit + index + 1).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB'), image: s.image ? <img src={s.image} alt="" className="h-10 w-10 rounded object-cover" /> : <ImageOff className="text-muted" aria-hidden="true" />, name: <Link className="text-primary-dark underline" to={`/suppliers/${s._id}`}>{s.name}</Link>, mobile: s.mobile, company: s.company || '-', status: t(s.isActive ? 'supActive' : 'supInactive') }));
  const columns = [['serial', 'serial'], ['image', 'image'], ['name', 'supName'], ['mobile', 'supMobile'], ['company', 'supCompany'], ['status', 'status']].map(([key, label]) => ({ key, label: t(label) }));
  return (
    <PageContainer>
      <PageHeader title={t('suppliers')} actions={user.permissions.includes('suppliers:manage') && <Button onClick={() => { setNotice(''); setAdding(true); }}>{t('supNew')}</Button>} />
      {notice && <p role="status" className="rounded-lg bg-tint p-2 text-sm">{t(notice)}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={control} maxLength={80} value={filters.search} onChange={set('search')} placeholder={t('supSearch')} aria-label={t('supSearch')} />
          <select className={control} value={filters.status} onChange={set('status')} aria-label={t('status')}>
            <option value="">{t('all')}</option><option value="active">{t('supActive')}</option><option value="inactive">{t('supInactive')}</option>
          </select>
        </div>
        <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
        <Pager page={filters.page} pages={query.data?.pagination.pages} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </Card>
      {adding && <SupplierForm onClose={(result) => { setAdding(false); setNotice(result ?? ''); }} />}
    </PageContainer>
  );
}
