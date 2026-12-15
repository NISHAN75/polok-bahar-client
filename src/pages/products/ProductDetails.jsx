import { useQuery } from '@tanstack/react-query';
import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loading from '../../components/common/Loading.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getProduct } from '../../services/product.service.js';
import { formatNumber } from '../../utils/format.js';
import ProductPrice from './ProductPrice.jsx';

export default function ProductDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [picked, setPicked] = useState(0);
  const query = useQuery({ queryKey: ['products', id], queryFn: () => getProduct(id), retry: false });
  const back = <Link to="/products"><Button variant="secondary">{t('pBack')}</Button></Link>;
  if (query.isPending) return <Loading />;
  if (query.isError) return <EmptyState title={t(query.error.response?.status === 404 ? 'pNotFound' : 'pLoadError')} action={back} />;

  const p = query.data;
  const n = (value) => formatNumber(value, language);
  const date = (value) => new Date(value).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' });
  const pick = (bn, en) => (language === 'bn' ? bn : en);
  const image = p.images[picked] ?? p.images[0];
  const rows = [
    ['pSku', p.sku], ['pBarcode', p.barcode || '-'], ['pCategory', pick(p.category.nameBn, p.category.nameEn)], ['purity', p.purity],
    ['pGross', n(p.grossWeight)], ['pStone', n(p.stoneWeight)], ['pNet', n(p.netGoldWeight)],
    ['pMaking', n(p.makingCharge)], ['pOther', n(p.otherCharges)],
    ['status', t(p.isActive ? 'active' : 'inactive')], ['created', date(p.createdAt)], ['pUpdated', date(p.updatedAt)],
  ];
  return (
    <PageContainer>
      <PageHeader title={pick(p.nameBn, p.nameEn)} subtitle={pick(p.nameEn, p.nameBn)} actions={
        <div className="flex gap-2">{back}{user.permissions.includes('products:update') && <Link to={`/products/${p._id}/edit`}><Button>{t('edit')}</Button></Link>}</div>} />
      {state?.notice && <p role="status" className="rounded-lg bg-tint p-3 text-sm">{t(state.notice)}</p>}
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
        <div className="space-y-4">
          <Card title={t('pPricing')}>
            {p.rate ? (
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-muted">{t('pRateUsed')}</dt><dd>{n(p.rate.ratePerGram)} ({p.rate.effectiveDate}){p.rate.isOld && <span className="ml-2 rounded-full border border-line px-2 py-1 text-xs">{t('pOldRate')}</span>}</dd>
                <dt className="text-muted">{t('pGoldValue')}</dt><dd>{n(p.goldValue)}</dd>
                <dt className="font-semibold">{t('pPrice')}</dt><dd className="text-lg font-bold"><ProductPrice product={p} /></dd>
              </dl>
            ) : <p className="text-sm">{t('pNoRateNote')}</p>}
          </Card>
          <Card title={t('pWeights')}>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              {rows.map(([key, value]) => <div key={key} className="contents"><dt className="text-muted">{t(key)}</dt><dd>{value}</dd></div>)}
            </dl>
            {(pick(p.descriptionBn, p.descriptionEn) || p.descriptionEn) && <p className="mt-3 text-sm">{pick(p.descriptionBn, p.descriptionEn) || p.descriptionEn}</p>}
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}