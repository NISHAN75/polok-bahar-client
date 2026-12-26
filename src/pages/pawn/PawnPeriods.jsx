import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { money } from '../../utils/money.js';
import { dmy } from './pawnUtils.js';

// One row for each month of interest charged (anniversary rule).
export default function PawnPeriods({ periods }) {
  const { t, language } = useLanguage();
  if (!periods.length) return null;
  const rows = periods.map((p) => ({
    id: p.no,
    no: p.no.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB'),
    period: `${dmy(p.from)} – ${dmy(p.to)}`,
    principal: money(p.principal, language),
    interest: money(p.interest, language),
  }));
  const columns = [['no', 'serial'], ['period', 'pawnMonthPeriod'], ['principal', 'pawnMonthPrincipal'], ['interest', 'pawnMonthInterest']]
    .map(([key, label]) => ({ key, label: t(label) }));

  return (
    <div>
      <h4 className="mb-1 text-sm font-semibold">{t('pawnMonthly')}</h4>
      <Table columns={columns} rows={rows} />
    </div>
  );
}