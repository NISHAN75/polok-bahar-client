import { useLanguage } from '../../hooks/useLanguage.js';
import { money } from '../../utils/money.js';
import { daysBetween, daysText, dmy } from './pawnUtils.js';

const Box = ({ label, value, strong }) => (
  <div className={`rounded-lg border border-line p-3 ${strong ? 'bg-tint' : 'bg-card'}`}>
    <p className="text-xs text-muted">{label}</p>
    <p className={strong ? 'text-lg font-bold' : 'font-semibold'}>{value}</p>
  </div>
);

export default function PawnBalance({ pawn, summary }) {
  const { t, language } = useLanguage();
  return (
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
        <Box label={t('pawnDuration')} value={daysText(daysBetween(pawn.pawnDate, summary.asOf), language)} />
        <Box label={t('pawnBalPrincipal')} value={money(summary.principalOutstanding, language)} />
        <Box label={t('pawnBalInterest')} value={money(summary.unpaidInterest, language)} />
        <Box label={t('pawnBalTotal')} value={money(summary.totalOutstanding, language)} strong />
        <Box label={t('pawnInterestRate')} value={`${pawn.interestRate}% ${t('pawnPerMonth')}`} />
      </div>
      <p className="text-xs text-muted">{t('pawnBalAsOf')} {dmy(summary.asOf)}</p>
    </div>
  );
}