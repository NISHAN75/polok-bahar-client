import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getSupplier } from '../../services/purchase.service.js';
import { State } from '../inventory/shared.jsx';
import { PurchaseList } from '../purchases/Purchases.jsx';
import SupplierForm from './SupplierForm.jsx';

export default function SupplierDetails() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');
  const query = useQuery({ queryKey: ['supplier', id], queryFn: () => getSupplier(id), retry: false });
  const s = query.data;
  return (
    <PageContainer>
      <PageHeader title={s?.name ?? t('suppliers')} actions={s && user.permissions.includes('suppliers:manage') && <Button onClick={() => setEditing(true)}>{t('supEdit')}</Button>} />
      {notice && <p role="status" className="rounded-lg bg-tint p-2 text-sm">{t(notice)}</p>}
      <State query={query}>
        {s && <Card>{s.image && <img src={s.image} alt="" className="mb-3 h-24 w-24 rounded-lg object-cover" />}<p>{s.mobile}</p><p>{s.address}</p><p className="text-muted">{[s.company, s.email, s.notes].filter(Boolean).join(' · ')}</p><p className="text-sm">{t(s.isActive ? 'supActive' : 'supInactive')}</p></Card>}
      </State>
      {user.permissions.includes('purchases:view') && <><h2 className="font-semibold">{t('supHistory')}</h2><PurchaseList supplierId={id} /></>}
      {editing && <SupplierForm supplier={s} onClose={(result) => { setEditing(false); setNotice(result ?? ''); }} />}
    </PageContainer>
  );
}
