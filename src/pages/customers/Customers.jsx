import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ImageOff, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listCustomers } from '../../services/customer.service.js';
import { control, Pager, State } from '../inventory/shared.jsx';
import CustomerForm from './CustomerForm.jsx';
import CustomerWhatsApp from './CustomerWhatsApp.jsx';

export default function Customers() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const [messaging, setMessaging] = useState(null);
  const query = useQuery({ queryKey: ['customers', filters], queryFn: () => listCustomers(filters), placeholderData: keepPreviousData, retry: false });

  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => (f.search === text ? f : { ...f, search: text, page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const { page = 1, limit = 20 } = query.data?.pagination ?? {};
  const rows = (query.data?.data ?? []).map((c, index) => ({
    id: c._id,
    serial: ((page - 1) * limit + index + 1).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB'),
    image: c.photo ? <img src={c.photo} alt="" className="h-10 w-10 rounded object-cover" /> : <ImageOff className="text-muted" aria-hidden="true" />,
    name: <Link className="text-primary-dark underline" to={`/customers/${c._id}`}>{c.name}</Link>,
    mobile: c.mobile,
    type: c.type || '-',
    status: t(c.isActive ? 'cusActive' : 'cusInactive'),
    whatsapp: (
      <button type="button" onClick={() => setMessaging(c)} title={t('cusWhatsApp')} aria-label={`${t('cusWhatsApp')}: ${c.name}`} className="rounded-lg border border-line-strong p-2 hover:bg-tint">
        <MessageCircle size={18} aria-hidden="true" />
      </button>
    ),
  }));
  const columns = [['serial', 'serial'], ['image', 'image'], ['name', 'cusName'], ['mobile', 'cusMobile'], ['type', 'cusType'], ['status', 'status'], ['whatsapp', 'cusWhatsApp']].map(([key, label]) => ({ key, label: t(label) }));

  return (
    <PageContainer>
      <PageHeader title={t('customers')} actions={user.permissions.includes('customers:manage') && <Button onClick={() => { setNotice(''); setAdding(true); }}>{t('cusNew')}</Button>} />
      {notice && <p role="status" className="rounded-lg bg-tint p-2 text-sm">{t(notice)}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={control} maxLength={80} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('cusSearch')} aria-label={t('cusSearch')} />
          <select className={control} value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))} aria-label={t('status')}>
            <option value="">{t('all')}</option><option value="active">{t('cusActive')}</option><option value="inactive">{t('cusInactive')}</option>
          </select>
        </div>
        <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
        <Pager page={filters.page} pages={query.data?.pagination.pages} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </Card>
      {adding && <CustomerForm onClose={(result) => { setAdding(false); setNotice(result ?? ''); }} />}
      {messaging && <CustomerWhatsApp customer={messaging} onClose={() => setMessaging(null)} />}
    </PageContainer>
  );
}