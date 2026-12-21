import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { customerSales } from '../../services/customer.service.js';
import { money } from '../../utils/money.js';
import { Pager, State } from '../inventory/shared.jsx';

export default function CustomerSales({ customerId }) {
  const { t, language } = useLanguage();
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ['customer-sales', customerId, page], queryFn: () => customerSales(customerId, { page }), placeholderData: keepPreviousData, retry: false });
  const rows = (query.data?.data ?? []).map((s) => ({
    id: s._id,
    invoice: <><Link className="text-primary-dark underline" to={`/sales/${s._id}`}>{s.invoiceNo}</Link>{!s.linked && <span className="ml-2 text-xs text-muted">({t('cusByMobile')})</span>}</>,
    date: new Date(s.createdAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' }),
    items: new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-IN').format(s.itemCount),
    total: money(s.grandTotal, language),
    status: t(s.status === 'cancelled' ? 'posCancelled' : 'cusCompleted'),
  }));
  const columns = [['invoice', 'cusInvoice'], ['date', 'cusDate'], ['items', 'cusItems'], ['total', 'cusTotal'], ['status', 'status']].map(([key, label]) => ({ key, label: t(label) }));

  return (
    <Card title={t('cusHistory')}>
      {query.data && <p className="mb-3 font-semibold">{t('cusTotalSales')}: {money(query.data.totalSales, language)}</p>}
      <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
      <Pager page={page} pages={query.data?.pagination.pages} onPage={setPage} />
    </Card>
  );
}