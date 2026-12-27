import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { METALS, PURITIES_OF } from '../../components/common/Metal.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listCategories } from '../../services/category.service.js';
import ItemRows from './ItemRows.jsx';
import ProductImages from './ProductImages.jsx';
import { blankItem, itemList, noDuplicateBarcodes, toApiItems } from './itemSchema.js';

const money = z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'pBadNumber')
  .transform(Number).pipe(z.number().min(0, 'pBadNumber').max(100000000, 'pBadNumber'));
const long = z.string().max(1000, 'tooLong');

// Product details only. Weights belong to the pieces (items), not to the product.
const base = z.object({
  nameBn: z.string().trim().max(120, 'tooLong').regex(/[\u0980-\u09FF]/, 'needBn'),
  nameEn: z.string().trim().max(120, 'tooLong').regex(/[a-z]/i, 'needEn'),
  sku: z.string().trim().regex(/^[A-Za-z0-9_-]{2,40}$/, 'pBadSku'),
  category: z.string().min(1, 'pPickCategory'),
  metal: z.enum(METALS),
  purity: z.enum(['24K', '22K', '21K', '18K']),
  makingCharge: money, otherCharges: money,
  descriptionBn: long, descriptionEn: long, isActive: z.boolean(),
});
// When adding a new product, at least one piece is required.
const createSchema = base.extend({ items: itemList })
  .refine((v) => noDuplicateBarcodes(v.items), { path: ['items'], message: 'iDupBarcode' });

const blank = { nameBn: '', nameEn: '', sku: '', category: '', metal: 'gold', purity: '22K', makingCharge: '0', otherCharges: '0', descriptionBn: '', descriptionEn: '', isActive: true };

export default function ProductForm({ product, pending, error, onSave, onCancel }) {
  const { t, language } = useLanguage();
  const [pictures, setPictures] = useState({ removeIds: [], files: [] });
  const categories = useQuery({ queryKey: ['categories', 'options'], queryFn: () => listCategories({ status: 'active', limit: 50 }) });
  const defaults = product
    ? { ...blank, ...Object.fromEntries(Object.keys(blank).map((key) => [key, product[key] ?? blank[key]])),
      category: product.category._id, makingCharge: String(product.makingCharge), otherCharges: String(product.otherCharges) }
    : { ...blank, items: [{ ...blankItem }] };
  const { register, handleSubmit, control, setValue, getValues, formState: { errors } } = useForm({ resolver: zodResolver(product ? base : createSchema), defaultValues: defaults });
  const field = (name, label = name) => ({ ...register(name), label: t(label), error: errors[name] && t(errors[name].message) });
  const metal = useWatch({ control, name: 'metal' });
  const options = [...(categories.data?.data ?? [])];
  if (product && !options.some((c) => c._id === product.category._id)) options.push(product.category);
  const box = 'mt-1 w-full rounded-lg border border-line-strong bg-card px-3 py-2 font-normal';

  // The metal is fixed once the product exists.
  const submit = ({ items, metal: chosen, ...values }) => onSave({ id: product?._id, values: product ? values : { ...values, metal: chosen }, items: items ? toApiItems(items) : [], ...pictures });

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Input {...field('nameBn', 'pNameBn')} />
        <Input {...field('nameEn', 'pNameEn')} />
        <Input {...field('sku', 'pSku')} autoCapitalize="characters" />
        <label className="block text-sm font-medium">{t('pCategory')}
          <select {...register('category')} className={box}>
            <option value="">-</option>
            {options.map((c) => <option key={c._id} value={c._id}>{language === 'bn' ? c.nameBn : c.nameEn}</option>)}
          </select>
          {errors.category && <span role="alert" className="mt-1 block text-sm text-danger">{t(errors.category.message)}</span>}
        </label>
        <label className="block text-sm font-medium">{t('metal')}
          {product ? <span className={`${box} block bg-tint`}>{t(`metal_${metal}`)}</span> : (
            <select className={box} {...register('metal', { onChange: (e) => { if (!PURITIES_OF[e.target.value].includes(getValues('purity'))) setValue('purity', '22K'); } })}>
              {METALS.map((m) => <option key={m} value={m}>{t(`metal_${m}`)}</option>)}
            </select>
          )}
        </label>
        <label className="block text-sm font-medium">{t('purity')}
          <select {...register('purity')} className={box}>{PURITIES_OF[metal].map((p) => <option key={p}>{p}</option>)}</select>
        </label>
        <Input inputMode="decimal" {...field('makingCharge', 'pMaking')} />
        <Input inputMode="decimal" {...field('otherCharges', 'pOther')} />
      </div>

      {product
        ? <p className="rounded-lg bg-tint p-3 text-sm text-muted">{t('iEditNote')}</p>
        : <ItemRows control={control} register={register} errors={errors} />}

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
