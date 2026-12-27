import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useWatch } from 'react-hook-form';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import { METALS, PURITIES_OF } from '../../components/common/Metal.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatGrams, gramsText, MAX_POINTS, toPoints } from '../../utils/weight.js';
import { control as selectClass } from '../inventory/shared.jsx';
import { newPawnItem } from './pawnSchema.js';

// One block per gold or silver item: name, weight (vori / ana / roti / point), purity and a photo or sketch.
export default function PawnItems({ control, register, errors, setFile, locked = false }) {
  const { t, language } = useLanguage();
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const rows = useWatch({ control, name: 'items' }) ?? [];
  const listError = errors.items?.root?.message ?? errors.items?.message;

  return (
    <section className="space-y-3 rounded-xl border border-line bg-tint/40 p-4">
      <div>
        <h3 className="font-semibold">{t('pawnItemsTitle')}</h3>
        <p className="text-xs text-muted">{t('iUnits')}</p>
      </div>

      {fields.map((field, i) => {
        const e = errors.items?.[i];
        const weightError = (e?.vori ?? e?.ana ?? e?.roti ?? e?.point)?.message;
        const points = toPoints(rows[i]);
        return (
          <div key={field.id} className="space-y-2 rounded-lg border border-line bg-card p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{t('pawnItem')} {i + 1}</span>
              {!locked && fields.length > 1 && (
                <button type="button" onClick={() => { setFile(rows[i]?.uid, null); remove(i); }} title={t('pawnRemoveItem')} aria-label={t('pawnRemoveItem')} className="rounded p-1 text-danger hover:bg-danger-tint"><Trash2 size={16} /></button>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium">{t('metal')}</label>
                <select disabled={locked} className={`${selectClass} w-full`} {...register(`items.${i}.metal`)}>
                  {METALS.map((m) => <option key={m} value={m}>{t(`metal_${m}`)}</option>)}
                </select>
              </div>
              <Input label={t('pawnItemName')} maxLength={120} error={e?.name && t(e.name.message)} {...register(`items.${i}.name`)} />
              <div>
                <label className="mb-1 block text-sm font-medium">{t('pawnPurity')}</label>
                <select disabled={locked} className={`${selectClass} w-full`} {...register(`items.${i}.purity`)}>
                  <option value="">{t('pawnNoPurity')}</option>
                  {PURITIES_OF[rows[i]?.metal ?? 'gold'].map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <Input label={t('pawnItemDesc')} maxLength={500} error={e?.description && t(e.description.message)} {...register(`items.${i}.description`)} />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {['vori', 'ana', 'roti', 'point'].map((unit) => (
                <Input key={unit} readOnly={locked} inputMode="numeric" placeholder="0" label={t(`u_${unit}`)} {...register(`items.${i}.${unit}`)} />
              ))}
            </div>
            {weightError && <p role="alert" className="text-sm text-danger">{t(weightError)}</p>}
            {points > 0 && points <= MAX_POINTS && <p className="text-sm text-muted">{t('iGrams')}: <strong>{formatGrams(gramsText(points), language)} g</strong></p>}
            <div>
              <p className="mb-1 text-sm font-medium">{t('pawnItemImage')}</p>
              <ImagePicker value={rows[i]?.image ?? ''} onChange={(file) => setFile(rows[i].uid, file)} />
            </div>
          </div>
        );
      })}

      {listError && <p role="alert" className="text-sm text-danger">{t(listError)}</p>}
      {!locked && fields.length < 20 && (
        <Button variant="secondary" className="flex items-center gap-1" onClick={() => append(newPawnItem())}><Plus size={16} />{t('pawnAddItem')}</Button>
      )}
    </section>
  );
}