import { useQuery } from '@tanstack/react-query';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getLedger } from '../../services/pawn.service.js';
import { whatsappLink, whatsappNumber } from '../../utils/whatsapp.js';
import { control } from '../inventory/shared.jsx';
import { todayDhaka } from './pawnSchema.js';
import { buildStatement, CALL_US } from './statementText.js';

// WhatsApp click-to-chat: opens WhatsApp (app or web) with the customer's number and the message ready.
// It uses no paid API and sends nothing by itself: the shop presses Send in WhatsApp.
export default function PawnMessage({ pawn }) {
  const { t, language } = useLanguage();
  const customer = pawn.customer;
  const [message, setMessage] = useState(CALL_US);
  const [statementLanguage, setStatementLanguage] = useState(language);
  const ledger = useQuery({ queryKey: ['pawn-ledger', pawn._id], queryFn: () => getLedger(pawn._id), retry: false });
  const [month, setMonth] = useState(todayDhaka().slice(0, 7));
  const mobile = ledger.data?.pawn.contactMobile ?? customer.mobile;
  const number = whatsappNumber(mobile);
  const text = message.trim();

  const open = () => window.open(whatsappLink(mobile, text), '_blank', 'noopener,noreferrer');
  const fill = (only) => setMessage(buildStatement(ledger.data, statementLanguage, only));

  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-2 font-semibold"><MessageCircle size={18} aria-hidden="true" />{t('pawnWhatsApp')}</h3>
      <p className="mb-2 text-sm">{customer.name} · {mobile}</p>

      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => setMessage(CALL_US)}>{t('pawnWaCallUs')}</Button>
        <Button variant="secondary" disabled={!ledger.data} onClick={() => fill('')}>{t('pawnWaStatement')}</Button>
        <Button variant="secondary" disabled={!ledger.data || !month} onClick={() => fill(month)}>{t('pawnWaMonthly')}</Button>
        <input type="month" className={control} value={month} onChange={(e) => setMonth(e.target.value)} aria-label={t('pawnWaMonth')} />
        <select className={control} value={statementLanguage} onChange={(e) => setStatementLanguage(e.target.value)} aria-label={t('pawnWaLanguage')}>
          <option value="bn">বাংলা</option>
          <option value="en">English</option>
        </select>
      </div>

      <label htmlFor="pawn-wa-text" className="mb-1 block text-sm font-medium">{t('pawnWaMessage')}</label>
      <textarea id="pawn-wa-text" rows={8} maxLength={3000} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-lg border border-line-strong bg-card px-3 py-2 text-sm" />
      {number
        ? <p className="mt-2 text-xs text-muted">{t('pawnWaHint')} (+{number})</p>
        : <p role="alert" className="mt-2 text-sm text-danger">{t('pawnWaBad')}</p>}
      <Button className="mt-3" disabled={!number || !text} onClick={open}>{t('pawnWaSend')}</Button>
    </Card>
  );
}