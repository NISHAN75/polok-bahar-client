import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImageOff, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import { METALS, PURITIES_OF, usePurityLabel } from '../../components/common/Metal.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listCategories } from '../../services/category.service.js';
import { deleteProduct, listProducts, setProductStatus } from '../../services/product.service.js';
import { formatNumber } from '../../utils/format.js';
import { formatGrams } from '../../utils/weight.js';

import { useProductBook } from './useProductBook.js';

const actions = { status: setProductStatus, remove: deleteProduct };
const control = 'rounded-lg border border-line-strong bg-card px-3 py-2 text-sm';

export default function Products() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { book, base } = useProductBook();
  const allowed = (action) => user.permissions.includes(`products:${action}`);
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [filters, setFilters] = useState({ search: '', status: 'all', metal: '', purity: '', category: '', page: 1 });
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');
  const change = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => (f.search === text ? f : { ...f, search: text, page: 1 })), 350);
    return () => clearTimeout(timer);
  }, [text]);

  const query = useQuery({ queryKey: ['products', 'list', book, filters], queryFn: () => listProducts({ ...filters, book }), placeholderData: keepPreviousData, retry: false });
  const categories = useQuery({ queryKey: ['categories', 'filter'], queryFn: () => listCategories({ status: 'all', limit: 50 }) });
  const pages = query.data?.pagination.pages;
  useEffect(() => { if (pages && filters.page > pages) setFilters((f) => ({ ...f, page: pages })); }, [pages, filters.page]);

  const mutation = useMutation({
    mutationFn: ({ type, values }) => actions[type](values),
    onSuccess: (data, { type }) => {
      setDialog(null);
      setNotice(type === 'remove' ? 'pRemoved' : 'saved');
      return queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
  const error = mutation.error && (mutation.error.response?.status === 409 ? 'pInUse' : 'failed');
  const open = (next) => { mutation.reset(); setNotice(''); setDialog(next); };
  const run = (type, values) => { if (!mutation.isPending) mutation.mutate({ type, values }); };
  const link = (label, onClick) => <button type="button" onClick={onClick} disabled={mutation.isPending} className="text-sm font-medium text-primary-dark underline">{t(label)}</button>;
  const pick = (bn, en) => (language === 'bn' ? bn : en);

  const purityLabel = usePurityLabel();
  const columns = ['pSerial', 'image', 'pName', 'pNetWeight', 'pSku', 'purity', 'status', 'actions'].map((key) => ({ key, label: t(key) }));
  const rows = (query.data?.data ?? []).map((p, index) => ({
    id: p._id,
    pSerial: formatNumber((filters.page - 1) * (query.data?.pagination.limit ?? 10) + index + 1, language),
    image: p.images[0] ? <img src={p.images[0].url} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded object-cover" /> : <ImageOff className="text-muted" aria-hidden="true" />,
    pName: <span>{pick(p.nameBn, p.nameEn)}<span className="block text-xs text-muted">{pick(p.category?.nameBn, p.category?.nameEn)}</span></span>,
    pNetWeight: p.pieces ? (
      <span>
        {formatGrams(p.net.grams, language)} {t('iGramsShort')}
        <span className="block text-xs text-muted">{[['vori', 'u_vori'], ['ana', 'u_ana'], ['roti', 'u_roti'], ['point', 'u_point']].filter(([unit]) => p.net[unit]).map(([unit, label]) => `${formatNumber(p.net[unit], language)} ${t(label)}`).join(' ') || '-'}</span>
      </span>
    ) : '-',
    pSku: p.sku,
    purity: purityLabel(p.metal, p.purity),
    status: <span className={`rounded-full px-2 py-1 text-xs ${p.isActive ? 'bg-tint' : 'border border-line text-muted'}`}>{t(p.isActive ? 'active' : 'inactive')}</span>,
    actions: (
      <div className="flex gap-3">
        <Link to={`${base}/${p._id}`} className="text-sm font-medium text-primary-dark underline">{t('pView')}</Link>
        {allowed('update') && <Link to={`${base}/${p._id}/edit`} className="text-sm font-medium text-primary-dark underline">{t('edit')}</Link>}
        {allowed('update') && link(p.isActive ? 'deactivate' : 'activate', () => (p.isActive ? open({ type: 'status', product: p }) : run('status', { id: p._id, isActive: true })))}
        {allowed('delete') && link('remove', () => open({ type: 'remove', product: p }))}
      </div>
    ),
  }));

  return (
    <PageContainer>
      <PageHeader title={t(book === 2 ? 'products2' : 'pTitle')} actions={allowed('create') && (
        <Link to={`${base}/new`}><Button className="flex items-center gap-1"><Plus size={16} />{t('pAdd')}</Button></Link>
      )} />
      {notice && <p role="status" className="rounded-lg bg-tint p-3 text-sm">{t(notice)}</p>}
      {!dialog && error && <p role="alert" className="text-sm text-danger">{t(error)}</p>}
      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('pSearch')} aria-label={t('pSearch')} className={`${control} min-w-0 flex-1`} />
          <select value={filters.category} aria-label={t('pCategory')} onChange={(e) => change({ category: e.target.value })} className={control}>
            <option value="">{t('pAllCategories')}</option>
            {(categories.data?.data ?? []).map((c) => <option key={c._id} value={c._id}>{pick(c.nameBn, c.nameEn)}</option>)}
          </select>
          <select value={filters.metal} aria-label={t('metal')} onChange={(e) => change({ metal: e.target.value, purity: '' })} className={control}>
            <option value="">{t('metalAll')}</option>
            {METALS.map((m) => <option key={m} value={m}>{t(`metal_${m}`)}</option>)}
          </select>
          <select value={filters.purity} aria-label={t('purity')} onChange={(e) => change({ purity: e.target.value })} className={control}>
            <option value="">{t('pAllPurities')}</option>
            {PURITIES_OF[filters.metal || 'gold'].map((p) => <option key={p}>{p}</option>)}
          </select>
          <select value={filters.status} aria-label={t('status')} onChange={(e) => change({ status: e.target.value })} className={control}>
            {['all', 'active', 'inactive'].map((value) => <option key={value} value={value}>{t(value)}</option>)}
          </select>
        </div>
        {query.isPending && <Loading />}
        {query.isError && <EmptyState title={t('pLoadError')} action={<Button variant="secondary" onClick={() => query.refetch()}>{t('retest')}</Button>} />}
        {query.isSuccess && (rows.length ? <Table columns={columns} rows={rows} /> : <EmptyState title={t('pEmpty')} />)}
        {pages > 1 && (
          <div className="mt-4 flex items-center justify-end gap-3 text-sm">
            <Button variant="secondary" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>{t('prev')}</Button>
            <span>{formatNumber(filters.page, language)} / {formatNumber(pages, language)}</span>
            <Button variant="secondary" disabled={filters.page >= pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>{t('next')}</Button>
          </div>
        )}
      </Card>
      {dialog && (
        <Modal title={t(dialog.type === 'remove' ? 'pConfirmRemove' : 'pConfirmDeactivate')} onClose={() => setDialog(null)}>
          <p className="mb-4">{pick(dialog.product.nameBn, dialog.product.nameEn)} ({dialog.product.sku})</p>
          {error && <p role="alert" className="mb-3 text-sm text-danger">{t(error)}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDialog(null)}>{t('cancel')}</Button>
            <Button disabled={mutation.isPending} onClick={() => run(dialog.type, { id: dialog.product._id, isActive: false })}>{t(dialog.type === 'remove' ? 'remove' : 'deactivate')}</Button>
          </div>
        </Modal>
      )}
    </PageContainer>
  );
}