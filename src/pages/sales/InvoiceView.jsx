import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useSettings } from '../../hooks/useSettings.js';
import { getSale } from '../../services/sales.service.js';
import { State } from '../inventory/shared.jsx';
import Cart from './Cart.jsx';
import InvoicePrint from './InvoicePrint.jsx';

export default function InvoiceView() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { user } = useAuth();
  const query = useQuery({ queryKey: ['sale', id], queryFn: () => getSale(id), retry: false });
  const invoice = query.data;
  const settings = useSettings();
  // Saved snapshot shown in the same layout as the cart.
  const items = invoice?.items.map((line) => ({ ...line, _id: line.item, net: line.weight, sellingPrice: line.total })) ?? [];
  return (
    <PageContainer>
      <PageHeader title={invoice?.invoiceNo ?? t('posInvoiceNo')} actions={(
        <div className="flex items-center gap-3 print:hidden">
          {invoice && settings && <Button onClick={() => window.print()}>{t('setPrint')}</Button>}
          {user.permissions.includes('sales:create') && <Link className="text-primary-dark underline" to="/sales/pos">{t('posNew')}</Link>}
        </div>
      )} />
      <State query={query}>
        {invoice && (
          <Card className="print:hidden">
            {invoice.status === 'cancelled' && <p className="font-bold text-danger">{t('posCancelled')}: {invoice.cancellation.reason}</p>}
            <p className="text-sm">{t('posCustomer')}: {invoice.isWalkIn ? t('posWalkIn') : [invoice.customer.name, invoice.customer.phone, invoice.customer.address].filter(Boolean).join(', ')}</p>
            <Cart items={items} />
          </Card>
        )}
      </State>
      {invoice && settings && <InvoicePrint invoice={invoice} settings={settings} />}
    </PageContainer>
  );
}
