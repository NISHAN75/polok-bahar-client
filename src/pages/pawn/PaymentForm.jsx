import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { addPayment } from '../../services/pawn.service.js';
import { ErrorText } from '../purchases/common.jsx';
import { todayDhaka } from './pawnSchema.js';
import { paymentSchema } from './paymentSchema.js';
import { usePawnBook } from './usePawnBook.js';

// Receive a payment. After saving, the printable receipt opens.
export default function PaymentForm({ pawnId }) {
  const { base } = usePawnBook();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const client = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: { date: todayDhaka(), amount: '', note: '' },
  });
  const save = useMutation({
    mutationFn: (values) => addPayment({ id: pawnId, ...values }),
    onSuccess: ({ payment }) => {
      client.invalidateQueries({ queryKey: ['pawn-ledger', pawnId] });
      navigate(`${base}/${pawnId}/payments/${payment._id}/receipt`);
    },
  });

  return (
    <form noValidate className="space-y-3 rounded-lg border border-line p-3" onSubmit={handleSubmit((values) => save.mutate(values))}>
      <h4 className="font-semibold">{t('pawnReceivePayment')}</h4>
      <div className="grid gap-3 sm:grid-cols-3">
        <Input type="date" label={t('pawnPayDate')} error={errors.date && t(errors.date.message)} {...register('date')} />
        <Input inputMode="decimal" placeholder="0" label={t('pawnPayAmount')} error={errors.amount && t(errors.amount.message)} {...register('amount')} />
        <Input maxLength={300} label={t('pawnPayNote')} error={errors.note && t(errors.note.message)} {...register('note')} />
      </div>
      <ErrorText error={save.error} />
      <Button type="submit" disabled={save.isPending}>{t(save.isPending ? 'pawnPaySaving' : 'pawnPaySave')}</Button>
    </form>
  );
}