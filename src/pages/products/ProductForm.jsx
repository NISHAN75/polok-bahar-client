import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listCategories } from '../../services/category.service.js';
import { formatNumber } from '../../utils/format.js';
import ProductImages from './ProductImages.jsx';

const num = (places, min) => z.string().trim().regex(new RegExp(`^\\d+(\\.\\d{1,${places}})?$`), 'pBadNumber')
  .transform(Number).pipe(z.number().min(min, 'pBadNumber').max(places === 3 ? 100000 : 100000000, 'pBadNumber'));
const long = z.string().max(1000, 'tooLong');
const schema = z.object({
  nameBn: z.string().trim().max(120, 'tooLong').regex(/[\u0980-\u09FF]/, 'needBn'),
  nameEn: z.string().trim().max(120, 'tooLong').regex(/[a-z]/i, 'needEn'),
  sku: z.string().trim().regex(/^[A-Za-z0-9_-]{2,40}$/, 'pBadSku'),
  barcode: z.string().trim().refine((v) => v === '' || /^[A-Za-z0-9-]{4,40}$/.test(v), 'pBadBarcode'),
  category: z.string().min(1, 'pPickCategory'),
  purity: z.enum(['24K', '22K', '21K', '18K']),
  grossWeight: num(3, 0.001), stoneWeight: num(3, 0), makingCharge: num(2, 0), otherCharges: num(2, 0),
  descriptionBn: long, descriptionEn: long, isActive: z.boolean(),
}).refine((v) => Math.round(v.stoneWeight * 1000) <= Math.round(v.grossWeight * 1000), { path: ['stoneWeight'], message: 'pStoneBig' });

const blank = { nameBn: '', nameEn: '', sku: '', barcode: '', category: '', purity: '22K', grossWeight: '', stoneWeight: '0', makingCharge: '0', otherCharges: '0', descriptionBn: '', descriptionEn: '', isActive: true };

export default function ProductForm({ product, pending, error, onSave, onCancel }) {
  const { t, language } = useLanguage();
  const [pictures, setPictures] = useState({ removeIds: [], files: [] });
  const categories = useQuery({ queryKey: ['categories', 'options'], queryFn: () => listCategories({ status: 'active', limit: 50 }) });
  const defaults = product
    ? { ...blank, ...Object.fromEntries(Object.keys(blank).map((key) => [key, product[key] ?? blank[key]])),
      category: product.category._id, grossWeight: String(product.grossWeight), stoneWeight: String(product.stoneWeight),
      makingCharge: String(product.makingCharge), otherCharges: String(product.otherCharges), barcode: product.barcode ?? '' }
    : blank;
  const { register, handleSubmit, control, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: defaults });
  const field = (name, label = name) => ({ ...register(name), label: t(label), error: errors[name] && t(errors[name].message) });
  const [gross, stone] = useWatch({ control, name: ['grossWeight', 'stoneWeight'] }).map(Number);
  const net = gross > 0 && stone >= 0 && stone <= gross ? (Math.round(gross * 1000) - Math.round(stone * 1000)) / 1000 : null;
  const options = [...(categories.data?.data ?? [])];
  if (product && !options.some((c) => c._id === product.category._id)) options.push(product.category);
  const box = 'mt-1 w-full rounded-lg border border-line-strong bg-card px-3 py-2 font-normal';

  return (
    <form noValidate onSubmit={handleSubmit((values) => onSave({ id: product?._id, values: { ...values, barcode: values.barcode }, ...pictures }))} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Input {...field('nameBn', 'pNameBn')} />
        <Input {...field('nameEn', 'pNameEn')} />
        <Input {...field('sku', 'pSku')} autoCapitalize="characters" />
        <Input {...field('barcode', 'pBarcode')} />
        <label className="block text-sm font-medium">{t('pCategory')}
          <select {...register('category')} className={box}>
            <option value="">-</option>
            {options.map((c) => <option key={c._id} value={c._id}>{language === 'bn' ? c.nameBn : c.nameEn}</option>)}
          </select>
          {errors.category && <span role="alert" className="mt-1 block text-sm text-danger">{t(errors.category.message)}</span>}
        </label>
        <label className="block text-sm font-medium">{t('purity')}
          <select {...register('purity')} className={box}>{['24K', '22K', '21K', '18K'].map((p) => <option key={p}>{p}</option>)}</select>
        </label>
        <Input inputMode="decimal" {...field('grossWeight', 'pGross')} />
        <Input inputMode="decimal" {...field('stoneWeight', 'pStone')} />
        <Input inputMode="decimal" {...field('makingCharge', 'pMaking')} />
        <Input inputMode="decimal" {...field('otherCharges', 'pOther')} />
      </div>
      {net !== null && <p className="text-sm text-muted">{t('pNet')}: {formatNumber(net, language)}</p>}
      {['descriptionBn', 'descriptionEn'].map((name) => (
        <label key={name} className="block text-sm font-medium">{t(name)}
          <textarea rows={2} maxLength={1000} className={box} {...register(name)} />
        </label>
      ))}
      <ProductImages existing={product?.images} onChange={setPictures} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" {...register('isActive')} />{t('active')}</label>
      {error && <p role="alert" className="text-sm text-danger">{t(error)}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
        <Button type="submit" disabled={pending}>{t(pending ? 'loading' : 'save')}</Button>
      </div>
    </form>
  );
}