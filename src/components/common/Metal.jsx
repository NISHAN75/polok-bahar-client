import { useLanguage } from '../../hooks/useLanguage.js';

export const METALS = ['gold', 'silver'];
export const PURITIES_OF = { gold: ['24K', '22K', '21K', '18K'], silver: ['22K', '21K', '18K'] };

// Silver is always named; plain "22K" means gold, as before.
export const usePurityLabel = () => {
  const { t } = useLanguage();
  return (metal, purity) => (metal === 'silver' ? `${t('metal_silver')} ${purity || ''}`.trim() : purity);
};

export function MetalTabs({ value, onChange }) {
  const { t } = useLanguage();
  return (
    <div role="group" aria-label={t('metal')} className="flex gap-1 print:hidden">
      {METALS.map((metal) => (
        <button key={metal} type="button" aria-pressed={value === metal} onClick={() => onChange(metal)}
          className={`rounded-lg border border-line px-4 py-2 text-sm ${value === metal ? 'bg-primary font-semibold text-on-primary' : 'bg-surface hover:bg-tint'}`}>{t(`metal_${metal}`)}</button>
      ))}
    </div>
  );
}
