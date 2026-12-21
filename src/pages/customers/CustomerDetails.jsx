import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getCustomer, saveCustomer } from '../../services/customer.service.js';
import { State } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';
import CustomerForm from './CustomerForm.jsx';
import CustomerPhoto from './CustomerPhoto.jsx';
import CustomerSales from './CustomerSales.jsx';

export default function CustomerDetails() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const query = useQuery({ queryKey: ['customer', id], queryFn: () => getCustomer(id), retry: false });
  const toggle = useMutation({ mutationFn: saveCustomer, onSuccess: () => ['customer', 'customers'].forEach((key) => client.invalidateQueries({ queryKey: [key] })) });
  const c = query.data;
  const canManage = user.permissions.includes('customers:manage');
  const change = () => {
    if (c.isActive && !window.confirm(t('cusDeactivateAsk'))) return;
    toggle.mutate({ id, isActive: !c.isActive });
  };
  const rows = c ? [
    ['cusMobile', c.mobile], ['cusAltMobile', c.altMobile], ['cusAddress', c.address], ['cusEmail', c.email],
    ['cusType', c.type], ['cusNotes', c.notes], ['status', t(c.isActive ? 'cusActive' : 'cusInactive')],
    ['cusCreated', new Date(c.createdAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })],
  ] : [];

  return (
    <PageContainer>
      <PageHeader title={c?.name ?? t('customers')} actions={c && canManage && (
        <div className="flex gap-2">
          <Button variant="secondary" disabled={toggle.isPending} onClick={change}>{t(c.isActive ? 'cusDeactivate' : 'cusActivate')}</Button>
          <Button onClick={() => setEditing(true)}>{t('cusEdit')}</Button>
        </div>
      )} />
      <ErrorText error={toggle.error} />
      <State query={query}>
        {c && (
          <Card>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {rows.map(([label, value]) => <div key={label}><dt className="text-muted">{t(label)}</dt><dd className="break-words font-medium">{value || '-'}</dd></div>)}
            </dl>
          </Card>
        )}
      </State>
      {c && <CustomerPhoto key={`photo-${id}`} customer={c} canManage={canManage} />}
      {c && user.permissions.includes('sales:view') && <CustomerSales key={id} customerId={id} />}
      {editing && <CustomerForm customer={c} onClose={() => setEditing(false)} />}
    </PageContainer>
  );
}