import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Table from '../../components/ui/Table.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { addAdjustment } from '../../services/pawn.service.js';
import { money } from '../../utils/money.js';
import { ErrorText } from '../purchases/common.jsx';
import { dmy } from './pawnUtils.js';

const NUMBER = /^\d+(\.\d{1,2})?$/;

function AdjustModal({ pawn, summary, onClose }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const [principal, setPrincipal] = useState(String(summary.principalOutstanding));
  const [rate, setRate] = useState(String(pawn.interestRate));
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const save = useMutation({
    mutationFn: (body) => addAdjustment({ id: pawn._id, ...body }),
    onSuccess: () => { client.invalidateQueries(); onClose(); },
  });

  const submit = (event) => {
    event.preventDefault();
    if (!NUMBER.test(principal) || !NUMBER.test(rate) || Number(rate) > 100) return setError('pawnAdjBad');
    if (!reason.trim()) return setError('pawnAdjNeedReason');
    const body = { reason: reason.trim() };
    if (Number(principal) !== summary.principalOutstanding) body.principal = Number(principal);
    if (Number(rate) !== pawn.interestRate) body.interestRate = Number(rate);
    if (body.principal === undefined && body.interestRate === undefined) return setError('pawnAdjNothing');
    setError('');
    save.mutate(body);
  };

  return (
    <Modal title={t('pawnAdjTitle')} onClose={onClose}>
      <form noValidate className="space-y-3" onSubmit={submit}>
        <Input inputMode="decimal" label={t('pawnBalPrincipal')} value={principal} onChange={(e) => setPrincipal(e.target.value)} />
        <Input inputMode="decimal" label={`${t('pawnInterestRate')} (% ${t('pawnPerMonth')})`} value={rate} onChange={(e) => setRate(e.target.value)} />
        <Input maxLength={300} label={t('pawnAdjReason')} value={reason} onChange={(e) => setReason(e.target.value)} />
        <p className="text-xs text-muted">{t('pawnAdjHint')}</p>
        {error && <p role="alert" className="text-sm text-danger">{t(error)}</p>}
        <ErrorText error={save.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>{t('cancel')}</Button>
          <Button type="submit" disabled={save.isPending}>{t('save')}</Button>
        </div>
      </form>
    </Modal>
  );
}

// "Edit principal / rate" button and the history of those edits.
export default function PawnAdjust({ pawn, summary, adjustments, canEdit }) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const rows = adjustments.map((a) => ({
    id: a._id,
    date: dmy(a.date),
    principal: `${money(a.oldPrincipal, language)} → ${money(a.newPrincipal, language)}`,
    rate: `${a.oldRate}% → ${a.newRate}%`,
    reason: a.reason,
    by: a.createdBy,
  }));
  const columns = [['date', 'pawnFieldDate'], ['principal', 'pawnBalPrincipal'], ['rate', 'pawnInterestRate'], ['reason', 'pawnAdjReason'], ['by', 'pawnAdjBy']]
    .map(([key, label]) => ({ key, label: t(label) }));

  return (
    <div className="space-y-2">
      {canEdit && <Button variant="secondary" onClick={() => setOpen(true)}>{t('pawnAdjTitle')}</Button>}
      {rows.length > 0 && (
        <div>
          <h4 className="mb-1 text-sm font-semibold">{t('pawnAdjHistory')}</h4>
          <Table columns={columns} rows={rows} />
        </div>
      )}
      {open && <AdjustModal pawn={pawn} summary={summary} onClose={() => setOpen(false)} />}
    </div>
  );
}
