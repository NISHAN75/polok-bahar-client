
import { Link } from 'react-router-dom';
import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { money } from '../../utils/money.js';
import { dmy } from './pawnUtils.js';
import { addTaka, editValue } from './paymentSchema.js';
import { usePawnBook } from './usePawnBook.js';

// Payments in date order, each with its interest/principal split, a receipt link and its correction history.
export default function PaymentHistory({ pawnId, payments, canEdit, onEdit }) {
  const { base } = usePawnBook();
  const { t, language } = useLanguage();
  const fmtMoney = (v) => money(v, language);
  const fmtTime = (value) => new Date(value).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' });

  const rows = payments.map((p) => ({
    id: p._id,
    receipt: p.receiptNo,
    date: dmy(p.date),
    paid: <strong>{fmtMoney(p.amount)}</strong>,
    interest: fmtMoney(p.split.interestPaid),
    principal: fmtMoney(p.split.principalPaid),
    remaining: fmtMoney(addTaka(p.split.principalAfter, p.split.interestDueAfter)),
    actions: (
      <span className="flex items-center gap-3">
        <Link className="text-primary-dark underline" to={`${base}/${pawnId}/payments/${p._id}/receipt`}>{t('pawnReceipt')}</Link>
        {canEdit && <button type="button" className="text-primary-dark underline" onClick={() => onEdit(p)}>{t('pawnEditPayment')}</button>}
      </span>
    ),
    history: p.edits.length ? (
      <details>
        <summary className="cursor-pointer">{t('pawnEdited')} ({p.edits.length})</summary>
        <ul className="mt-1 space-y-1 whitespace-normal text-xs">
          {p.edits.map((e) => (
            <li key={e._id}>
              {t(e.field === 'amount' ? 'pawnFieldAmount' : 'pawnFieldDate')}: {editValue(e.field, e.oldValue, fmtMoney, dmy)} → {editValue(e.field, e.newValue, fmtMoney, dmy)}
              {' · '}{t('pawnBy')} {e.editedBy || '-'} · {fmtTime(e.editedAt)}{e.reason && ` · ${e.reason}`}
            </li>
          ))}
        </ul>
      </details>
    ) : '-',
  }));
  const columns = [['receipt', 'pawnReceiptNo'], ['date', 'pawnPayDate'], ['paid', 'pawnPaidAmount'], ['interest', 'pawnInterestPaid'], ['principal', 'pawnPrincipalPaid'], ['remaining', 'pawnRemaining'], ['actions', 'pawnActions'], ['history', 'pawnEdited']]
    .map(([key, label]) => ({ key, label: t(label) }));

  return rows.length ? <Table columns={columns} rows={rows} /> : <p className="text-sm text-muted">{t('pawnNoPayments')}</p>;
}