import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';

const description = z.string().max(500, 'tooLong');
const schema = z.object({
  nameBn: z.string().trim().max(80, 'tooLong').regex(/[\u0980-\u09FF]/, 'needBn'),
  nameEn: z.string().trim().max(80, 'tooLong').regex(/[a-z]/i, 'needEn'),
  descriptionBn: description,
  descriptionEn: description,
  isActive: z.boolean(),
});
const empty = { nameBn: '', nameEn: '', descriptionBn: '', descriptionEn: '', isActive: true };

export default function CategoryForm({ category, pending, error, onSave, onCancel }) {
  const { t } = useLanguage();
  const [picture, setPicture] = useState({ file: null, removeImage: false });
  const defaultValues = Object.fromEntries(Object.entries(empty).map(([key, value]) => [key, category?.[key] ?? value]));
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  const field = (name) => ({ ...register(name), label: t(name), error: errors[name] && t(errors[name].message) });
  return (
    <form noValidate onSubmit={handleSubmit((values) => onSave({ ...values, ...picture, id: category?._id }))} className="space-y-3">
      <Input {...field('nameBn')} />
      <Input {...field('nameEn')} />
      {['descriptionBn', 'descriptionEn'].map((name) => (
        <label key={name} className="block text-sm font-medium">{t(name)}
          <textarea rows={2} maxLength={500} className="mt-1 w-full rounded-lg border border-line-strong bg-card px-3 py-2 font-normal" {...register(name)} />
        </label>
      ))}
      <ImagePicker value={category?.image} onChange={(file, removeImage) => setPicture({ file, removeImage })} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" {...register('isActive')} />{t('active')}</label>
      {error && <p role="alert" className="text-sm text-danger">{t(error)}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
        <Button type="submit" disabled={pending}>{t(pending ? 'loading' : 'save')}</Button>
      </div>
    </form>
  );
}