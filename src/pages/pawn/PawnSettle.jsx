import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getSettlement, settlePawn } from '../../services/pawn.service.js';
import { money } from '../../utils/money.js';
import { ErrorText } from '../purchases/common.jsx';
import { todayDhaka } from './pawnSchema.js';
import { dmy } from './pawnUtils.js';
import { usePawnBook } from './usePawnBook.js';

const Line = ({ label, value, strong }) => (
  <div className={`flex justify-between gap-4 text-sm ${strong ? 'border-t border-line pt-2 text-base font-bold' : ''}`}><span>{label}</span><span>{value}</span></div>
);

// Close the loan: shows what is owed on the chosen date (worked out by the server), then settles after a confirmation.
export default function PawnSettle({ pawn }) {
  const { base } = usePawnBook();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [date, setDate] = useState(todayDhaka());
  const [note, setNote] = useState('');
  const active = pawn.status === 'active';
  const m = (value) => money(value, language);

  const quote = useQuery({
    queryKey: ['pawn-quote', pawn._id, date],
    queryFn: () => getSettlement(pawn._id, date),
    enabled: active && /^\d{4}-\d{2}-\d{2}$/.test(date),
    retry: false,
  });
  const settle = useMutation({
    mutationFn: () => settlePawn({ id: pawn._id, date, note }),
    onSuccess: ({ paymentId }) => {
      ['pawn', 'pawn-ledger', 'pawn-returns', 'pawns'].forEach((key) => client.invalidateQueries({ queryKey: [key] }));
      if (paymentId) navigate(`${base}/${pawn._id}/payments/${paymentId}/receipt`);
    },
  });

  if (!active) {
    const s = pawn.settlement;
    return s ? (
      <Card>
        <h3 className="mb-2 font-semibold">{t('pawnSettledInfo')}</h3>
        <div className="space-y-1">
          <Line label={t('pawnSettledOn')} value={dmy(s.date)} />
          <Line label={t('pawnRemainingPrincipal')} value={m(s.principal)} />
          <Line label={t('pawnBalInterest')} value={m(s.interest)} />
          <Line label={t('pawnSettledAmount')} value={m(s.amount)} strong />
        </div>
        {s.payment ? <Link className="mt-2 inline-block text-primary-dark underline" to={`${base}/${pawn._id}/payments/${s.payment}/receipt`}>{t('pawnReceipt')}</Link> : <p className="mt-2 text-sm text-muted">{t('pawnNothingDue')}</p>}
      </Card>
    ) : null;
  }
  if (!user.permissions.includes('pawn:manage')) return null;

  const ask = () => {
    if (window.confirm(`${t('pawnSettleAsk')} ${m(quote.data.total)}`)) settle.mutate();
  };

  return (
    <Card>
      <h3 className="mb-3 font-semibold">{t('pawnSettleTitle')}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input type="date" label={t('pawnSettleDate')} value={date} onChange={(e) => setDate(e.target.value)} />
        <Input label={t('pawnPayNote')} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <div className="mt-3 space-y-1">
        <ErrorText error={quote.error} />
        {quote.data && (
          <>
            <Line label={t('pawnRemainingPrincipal')} value={m(quote.data.principal)} />
            <Line label={t('pawnBalInterest')} value={m(quote.data.interest)} />
            <Line label={t('pawnSettleTotal')} value={m(quote.data.total)} strong />
          </>
        )}
      </div>
      <ErrorText error={settle.error} />
      <Button className="mt-3" disabled={!quote.data || settle.isPending} onClick={ask}>{t(settle.isPending ? 'pawnSettleBusy' : 'pawnSettleButton')}</Button>
    </Card>
  );
}