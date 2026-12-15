import { Copy, Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useWatch } from 'react-hook-form';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { MAX_POINTS, formatGrams, gramsText, toPoints } from '../../utils/weight.js';
import { blankItem } from './itemSchema.js';

const box = 'mt-1 w-full rounded-lg border border-line-strong bg-card px-3 py-2 font-normal';

// Weight entry in vori / ana / roti / point. One block per physical piece.
export default function ItemRows({ control, register, errors }) {
  const { t, language } = useLanguage();
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const rows = useWatch({ control, name: 'items' }) ?? [];
  const listError = errors.items?.root?.message ?? errors.items?.message;

  return (
    <section className="space-y-3 rounded-xl border border-line bg-tint/40 p-4">
      <div>
        <h3 className="font-semibold">{t('iTitle')}</h3>
        <p className="text-sm text-muted">{t('iHelp')}</p>
        <p className="text-xs text-muted">{t('iUnits')}</p>
      </div>

      {fields.map((field, i) => {
        const e = errors.items?.[i];
        const weightError = (e?.vori ?? e?.ana ?? e?.roti ?? e?.point)?.message;
        const points = toPoints(rows[i]);
        return (
          <div key={field.id} className="space-y-2 rounded-lg border border-line bg-card p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{t('iPiece')} {i + 1}</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => append({ ...rows[i], barcode: '' })} title={t('iCopy')} aria-label={t('iCopy')} className="rounded p-1 hover:bg-tint"><Copy size={16} /></button>
                {fields.length > 1 && <button type="button" onClick={() => remove(i)} title={t('iRemove')} aria-label={t('iRemove')} className="rounded p-1 text-danger hover:bg-danger-tint"><Trash2 size={16} /></button>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {['vori', 'ana', 'roti', 'point'].map((unit) => (
                <Input key={unit} inputMode="numeric" placeholder="0" label={t(`u_${unit}`)} {...register(`items.${i}.${unit}`)} />
              ))}
            </div>
            {weightError && <p role="alert" className="text-sm text-danger">{t(weightError)}</p>}
            {points > 0 && points <= MAX_POINTS && <p className="text-sm text-muted">{t('iGrams')}: <strong>{formatGrams(gramsText(points), language)} g</strong></p>}
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="block text-sm font-medium">{t('purity')}
                <select className={box} {...register(`items.${i}.purity`)}>
                  <option value="">{t('iSamePurity')}</option>
                  {['24K', '22K', '21K', '18K'].map((p) => <option key={p}>{p}</option>)}
                </select>
              </label>
              <Input label={t('pBarcode')} error={e?.barcode && t(e.barcode.message)} {...register(`items.${i}.barcode`)} />
            </div>
          </div>
        );
      })}

      {listError && <p role="alert" className="text-sm text-danger">{t(listError)}</p>}
      {fields.length < 50 && (
        <Button variant="secondary" className="flex items-center gap-1" onClick={() => append({ ...blankItem })}><Plus size={16} />{t('iAddPiece')}</Button>
      )}
    </section>
  );
}
