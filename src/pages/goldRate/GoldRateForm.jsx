import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { PURITIES_OF } from '../../components/common/Metal.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatNumber } from '../../utils/format.js';

const schema = z.object({
  purity: z.enum(['24K', '22K', '21K', '18K']),
  ratePerGram: z.string().regex(/^\d+(\.\d{1,2})?$/, 'badRate').transform(Number).pipe(z.number().positive('badRate').max(1000000, 'badRate')),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'badDate'),
});

export default function GoldRateForm({ metal = 'gold', purity = '22K', pending, failure, onSave, onCancel }) {
  const { t, language } = useLanguage();
  const effectiveDate = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  const { register, handleSubmit, control, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { purity, ratePerGram: '', effectiveDate } });
  const field = (name) => ({ ...register(name), label: t(name), error: errors[name] && t(errors[name].message) });
  const gram = Number(useWatch({ control, name: 'ratePerGram' }));
  return (
    <form noValidate onSubmit={handleSubmit((values) => onSave({ metal, ...values }))} className="space-y-3">
      <label className="block text-sm font-medium">{t('purity')}
        <select {...register('purity')} className="mt-1 w-full rounded-lg border border-line-strong bg-card px-3 py-2">
          {PURITIES_OF[metal].map((p) => <option key={p}>{p}</option>)}
        </select>
      </label>
      <Input inputMode="decimal" {...field('ratePerGram')} />
      {/* Preview only; the server calculates the saved value. */}
      {gram > 0 && <p className="text-sm text-muted">{t('ratePerBhori')}: {formatNumber(Math.round((Math.round(gram * 100) * 11664) / 1000) / 100, language)}</p>}
      <Input type="date" {...field('effectiveDate')} />
      <p className="text-sm text-muted">{t('rateNote')}</p>
      {failure && <p role="alert" className="text-sm text-danger">{failure}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
        <Button type="submit" disabled={pending}>{t(pending ? 'loading' : 'save')}</Button>
      </div>
    </form>
  );
}