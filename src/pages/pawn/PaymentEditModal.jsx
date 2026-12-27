import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { editPayment } from '../../services/pawn.service.js';
import { ErrorText } from '../purchases/common.jsx';
import { amountText, paymentEditSchema } from './paymentSchema.js';

// Correct the amount or the date of a payment. The server keeps the old and new values in the audit history.
export default function PaymentEditModal({ pawnId, payment, onClose }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const [unchanged, setUnchanged] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(paymentEditSchema),
    defaultValues: { date: payment.date, amount: amountText(payment.amount), reason: '' },
  });
  const save = useMutation({
    mutationFn: (body) => editPayment({ id: pawnId, paymentId: payment._id, ...body }),
    onSuccess: () => { ['pawn-ledger', 'pawn-quote'].forEach((key) => client.invalidateQueries({ queryKey: [key] })); onClose(); },
  });

  const submit = (values) => {
    const body = { reason: values.reason };
    if (values.amount !== payment.amount) body.amount = values.amount;
    if (values.date !== payment.date) body.date = values.date;
    if (body.amount === undefined && body.date === undefined) return setUnchanged(true);
    setUnchanged(false);
    save.mutate(body);
  };

  return (
    <Modal title={`${t('pawnEditTitle')} · ${payment.receiptNo}`} onClose={onClose}>
      <form noValidate className="space-y-3" onSubmit={handleSubmit(submit)}>
        <Input type="date" label={t('pawnPayDate')} error={errors.date && t(errors.date.message)} {...register('date')} />
        <Input inputMode="decimal" label={t('pawnPayAmount')} error={errors.amount && t(errors.amount.message)} {...register('amount')} />
        <Input maxLength={300} label={t('pawnEditReason')} error={errors.reason && t(errors.reason.message)} {...register('reason')} />
        {unchanged && <p role="alert" className="text-sm text-danger">{t('pawnNothingChanged')}</p>}
        <ErrorText error={save.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>{t('cancel')}</Button>
          <Button type="submit" disabled={save.isPending}>{t(save.isPending ? 'pawnPaySaving' : 'pawnEditSave')}</Button>
        </div>
      </form>
    </Modal>
  );
}