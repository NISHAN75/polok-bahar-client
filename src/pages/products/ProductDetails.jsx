import { useQuery } from '@tanstack/react-query';
import { ImageOff, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import { usePurityLabel } from '../../components/common/Metal.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listProductItems } from '../../services/item.service.js';
import { getProduct } from '../../services/product.service.js';
import { formatNumber } from '../../utils/format.js';
import { formatGrams } from '../../utils/weight.js';
import AddItems from './AddItems.jsx';
import ItemActions from './ItemActions.jsx';
import ProductPrice from './ProductPrice.jsx';
import { productBase, useProductBook } from './useProductBook.js';

export default function ProductDetails() {
  const purityLabel = usePurityLabel();
  const { id } = useParams();
  const { book, base } = useProductBook();
  const { state } = useLocation();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [picked, setPicked] = useState(0);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState(state?.notice ?? '');
  const query = useQuery({ queryKey: ['products', id], queryFn: () => getProduct(id), retry: false });
  const items = useQuery({ queryKey: ['products', id, 'items'], queryFn: () => listProductItems(id, { limit: 100 }), enabled: !!id });
  const back = <Link to={productBase(query.data?.book ?? book)}><Button variant="secondary">{t('pBack')}</Button></Link>;
  if (query.isPending) return <Loading />;
  if (query.isError) return <EmptyState title={t(query.error.response?.status === 404 ? 'pNotFound' : 'pLoadError')} action={back} />;

  const p = query.data;
  const n = (value) => formatNumber(value, language);
  const date = (value) => new Date(value).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' });
  const pick = (bn, en) => (language === 'bn' ? bn : en);
  const image = p.images[picked] ?? p.images[0];
  const rows = [
    ['pSku', p.sku], ['pCategory', pick(p.category.nameBn, p.category.nameEn)], ['purity', purityLabel(p.metal, p.purity)],
    ['pMaking', n(p.makingCharge)], ['pOther', n(p.otherCharges)],
    ['status', t(p.isActive ? 'active' : 'inactive')], ['created', date(p.createdAt)], ['pUpdated', date(p.updatedAt)],
  ];
  const columns = ['iSerial', 'purity', 'u_vori', 'u_ana', 'u_roti', 'u_point', 'iGramsShort', 'pBarcode', 'status', 'pPrice', 'actions'].map((key) => ({ key, label: t(key) }));
  const itemRows = (items.data?.data ?? []).map((item) => ({
    id: item._id, iSerial: n(item.serial), purity: purityLabel(item.metal, item.purity),
    u_vori: n(item.net.vori), u_ana: n(item.net.ana), u_roti: n(item.net.roti), u_point: n(item.net.point),
    iGramsShort: formatGrams(item.net.grams, language), pBarcode: item.barcode || '-', status: t(`st_${item.status}`),
    pPrice: <ProductPrice product={item} />,
    actions: <ItemActions item={item} productId={id} onDone={setNotice} />,
  }));

  return (
    <PageContainer>
      <PageHeader title={pick(p.nameBn, p.nameEn)} subtitle={pick(p.nameEn, p.nameBn)} actions={
        <div className="flex gap-2">{back}{user.permissions.includes('products:update') && <Link to={`${base}/${p._id}/edit`}><Button>{t('edit')}</Button></Link>}</div>} />
      {notice && <p role="status" className="rounded-lg bg-tint p-3 text-sm">{t(notice)}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('pImages')}>
          {image ? <img src={image.url} alt="" referrerPolicy="no-referrer" className="aspect-square w-full rounded-lg object-cover" /> : <ImageOff className="mx-auto my-10 text-muted" size={48} aria-hidden="true" />}
          {p.images.length > 1 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {p.images.map((img, i) => (
                <li key={img._id}><button type="button" onClick={() => setPicked(i)} aria-label={`${t('pImages')} ${i + 1}`} className={`rounded-lg border-2 ${i === picked ? 'border-primary' : 'border-transparent'}`}>
                  <img src={img.url} alt="" referrerPolicy="no-referrer" className="h-14 w-14 rounded-md object-cover" /></button></li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={t('pWeights')}>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
            {rows.map(([key, value]) => <div key={key} className="contents"><dt className="text-muted">{t(key)}</dt><dd>{value}</dd></div>)}
          </dl>
          {(pick(p.descriptionBn, p.descriptionEn) || p.descriptionEn) && <p className="mt-3 text-sm">{pick(p.descriptionBn, p.descriptionEn) || p.descriptionEn}</p>}
        </Card>
      </div>

      <Card title={t('iTitle')}>
        {user.permissions.includes('products:create') && !adding && (
          <div className="mb-3 flex justify-end"><Button className="flex items-center gap-1" onClick={() => { setNotice(''); setAdding(true); }}><Plus size={16} />{t('iAddMore')}</Button></div>
        )}
        {items.isPending && <Loading />}
        {items.isError && <EmptyState title={t('pLoadError')} />}
        {items.isSuccess && (itemRows.length ? <Table columns={columns} rows={itemRows} /> : <EmptyState title={t('iEmpty')} />)}
      </Card>
      {adding && <AddItems productId={id} onCancel={() => setAdding(false)} onDone={() => { setAdding(false); setNotice('iSaved'); }} />}
    </PageContainer>
  );
}
