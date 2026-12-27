import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useShopName } from '../../hooks/useSettings.js';
import { getPayment } from '../../services/pawn.service.js';
import { money } from '../../utils/money.js';
import { State } from '../inventory/shared.jsx';
import { dmy } from './pawnUtils.js';
import { addTaka } from './paymentSchema.js';
import { usePawnBook } from './usePawnBook.js';

const Line = ({ label, children }) => <p className="text-sm"><span className="font-semibold">{label}: </span>{children}</p>;
const Row = ({ label, value, bold }) => (
  <tr className={`border-b border-black/40 ${bold ? 'font-bold' : ''}`}><td className="px-1 py-1">{label}</td><td className="px-1 py-1 text-right">{value}</td></tr>
);

// Printable payment receipt. Plain black on white so it prints clearly.
export default function PaymentReceipt() {
  const { base } = usePawnBook();
  const { id, paymentId } = useParams();
  const { t, language } = useLanguage();
  const shopName = useShopName();
  const query = useQuery({ queryKey: ['pawn-receipt', id, paymentId], queryFn: () => getPayment(id, paymentId), retry: false });
  const { pawn, payment } = query.data ?? {};
  const m = (value) => money(value, language);

  return (
    <PageContainer>
      <PageHeader title={payment?.receiptNo ?? t('pawnReceiptTitle')} actions={(
        <div className="flex items-center gap-3">
          <Link className="text-primary-dark underline" to={`${base}/${id}`}>{t('pawnBackToPawn')}</Link>
          {payment && <Button onClick={() => window.print()}>{t('pawnPrintReceipt')}</Button>}
        </div>
      )} />
      <State query={query}>
        {payment && (
          <div className="print-area mx-auto w-full max-w-xl space-y-4 border border-black bg-white p-6 text-black">
            <header className="border-b-2 border-black pb-2 text-center">
              <h2 className="text-2xl font-bold">{shopName}</h2>
              <p className="text-sm font-semibold uppercase tracking-wide">{t('pawnReceiptTitle')}</p>
            </header>
            <div className="grid grid-cols-2 gap-2">
              <Line label={t('pawnReceiptNo')}>{payment.receiptNo}</Line>
              <Line label={t('pawnPayDate')}>{dmy(payment.date)}</Line>
              <Line label={t('pawnTicket')}>{pawn.ticketNo}</Line>
              <Line label={t('pawnSerial')}>{pawn.serialNo}</Line>
            </div>
            <div className="space-y-1 border-t border-black pt-3">
              <Line label={t('pawnCustomer')}>{pawn.customer.name}</Line>
              <Line label={t('pawnMobile')}>{pawn.customer.mobile}</Line>
              <Line label={t('pawnLoan')}>{m(pawn.loanAmount)}</Line>
              <Line label={t('pawnInterestRate')}>{pawn.interestRate}% {t('pawnPerMonth')}</Line>
            </div>
            <p className="border-y-2 border-black py-2 text-center text-xl font-bold">{t('pawnReceived')}: {m(payment.amount)}</p>
            <table className="w-full border-collapse text-sm">
              <tbody>
                <Row label={`${t('pawnInterestPaid')} (${pawn.interestRule === 'anniversary' ? `${payment.split.months} ${t('pawnMonths')}` : `${payment.split.days} ${t('pawnDays')}`})`} value={m(payment.split.interestPaid)} />
                <Row label={t('pawnPrincipalPaid')} value={m(payment.split.principalPaid)} />
                <Row label={t('pawnRemainingPrincipal')} value={m(payment.split.principalAfter)} />
                <Row label={t('pawnRemainingInterest')} value={m(payment.split.interestDueAfter)} />
                <Row label={t('pawnRemainingTotal')} value={m(addTaka(payment.split.principalAfter, payment.split.interestDueAfter))} bold />
              </tbody>
            </table>
            {payment.note && <Line label={t('pawnNoteLabel')}>{payment.note}</Line>}
            {payment.edits.length > 0 && <p className="text-xs">{t('pawnReceiptEdited')}</p>}
            <div className="grid grid-cols-2 gap-12 pt-10 text-center text-sm">
              <p className="border-t border-black pt-1">{t('pawnSigCustomer')}</p>
              <p className="border-t border-black pt-1">{t('pawnSigReceived')}</p>
            </div>
          </div>
        )}
      </State>
    </PageContainer>
  );
}