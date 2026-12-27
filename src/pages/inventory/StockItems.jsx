import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePurityLabel } from '../../components/common/Metal.jsx';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listStock } from '../../services/inventory.service.js';
import { formatNumber } from '../../utils/format.js';
import StatusDialog from './StatusDialog.jsx';
import { control, Pager, State, Weight } from './shared.jsx';

export default function StockItems({ filters }) {
  const purityLabel = usePurityLabel();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [status, setStatus] = useState('in_stock');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  useEffect(() => setPage(1), [filters, status]);
  const params = { ...filters, status, page, limit: 10 };
  const query = useQuery({ queryKey: ['inventory', 'items', params], queryFn: () => listStock(params), placeholderData: keepPreviousData, retry: false });
  const canChange = user.permissions.includes('inventory:manage');

  const columns = [['name', 'invProduct'], ['serial', 'iSerial'], ['purity', 'purity'], ['weight', 'invWeightCol'], ['barcode', 'pBarcode'], ['status', 'status'], ['actions', 'actions']]
    .map(([key, label]) => ({ key, label: t(label) }));
  const rows = (query.data?.data ?? []).map((item) => ({
    id: item._id,
    name: <Link to={`/products/${item.productId}`} className="text-primary-dark underline">{item.productName[language]}<span className="block text-xs text-muted">{item.sku}</span></Link>,
    serial: formatNumber(item.serial, language),
    purity: purityLabel(item.metal, item.purity),
    weight: <Weight value={item.net} />,
    barcode: item.barcode || '-',
    status: t(`st_${item.status}`),
    actions: canChange && item.status !== 'cancelled' ? <button type="button" onClick={() => setSelected(item)} className="text-sm font-medium text-primary-dark underline">{t('invChange')}</button> : '-',
  }));

  return (
    <Card title={t('invItems')}>
      <select value={status} aria-label={t('status')} onChange={(e) => setStatus(e.target.value)} className={`${control} mb-4`}>
        {['all', 'in_stock', 'sold', 'damaged', 'lost', 'cancelled'].map((s) => <option key={s} value={s}>{t(s === 'all' ? 'all' : `st_${s}`)}</option>)}
      </select>
      <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
      <Pager page={page} pages={query.data?.pagination.pages} onPage={setPage} />
      {selected && <StatusDialog item={selected} onClose={() => setSelected(null)} />}
    </Card>
  );
}