import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getLedger, getPawn, updatePawn, uploadItemImage } from '../../services/pawn.service.js';
import { State } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';
import PawnItems from './PawnItems.jsx';
import { newPawnItem, pawnSchema, toApiPawn } from './pawnSchema.js';
import { pointsToWeight } from './pawnUtils.js';
import { usePawnBook } from './usePawnBook.js';

const formValues = (pawn) => ({
  pawnDate: pawn.pawnDate,
  loanAmount: String(pawn.loanAmount),
  interestRate: String(pawn.interestRateBp / 100),
  notes: pawn.notes ?? '',
  items: pawn.items.map((item) => ({
    ...newPawnItem(), _id: item._id, name: item.name, description: item.description, metal: item.metal ?? 'gold', purity: item.purity, image: item.image,
    ...Object.fromEntries(Object.entries(pointsToWeight(item.points)).map(([key, value]) => [key, String(value)])),
  })),
});

export default function PawnEdit() {
  const { id } = useParams();
  const { t } = useLanguage();
  const pawn = useQuery({ queryKey: ['pawn', id], queryFn: () => getPawn(id), retry: false });
  const ledger = useQuery({ queryKey: ['pawn-ledger', id], queryFn: () => getLedger(id), retry: false });
  const locked = ledger.data && (ledger.data.payments.length > 0 || ledger.data.adjustments.length > 0);

  return (
    <PageContainer>
      <PageHeader title={`${t('pawnEditTitle')} ${pawn.data?.ticketNo ?? ''}`} />
      <State query={pawn}>
        <State query={ledger}>
          {pawn.data && ledger.data && <EditForm key={id} pawn={pawn.data} locked={locked} />}
        </State>
      </State>
    </PageContainer>
  );
}

function EditForm({ pawn, locked }) {
  const { base } = usePawnBook();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [reason, setReason] = useState('');
  const [needReason, setNeedReason] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const files = useRef({});
  const setFile = (uid, file) => { if (!uid) return; if (file) files.current[uid] = file; else delete files.current[uid]; };
  // The values are read once, so a background refetch never wipes what is being typed.
  const [defaults] = useState(() => formValues(pawn));
  const { register, control, handleSubmit, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(pawnSchema), defaultValues: defaults });
  const done = () => { client.invalidateQueries(); navigate(`${base}/${pawn._id}`); };

  const save = useMutation({
    mutationFn: async (values) => {
      const { customerId, ...body } = toApiPawn(null, values);
      // A photo-only change has nothing to PATCH.
      const saved = isDirty ? await updatePawn({ id: pawn._id, ...body, reason }) : pawn;
      let failed = false;
      for (const [index, row] of values.items.entries()) {
        const file = files.current[row.uid];
        if (!file) continue;
        // The text is already saved, so a failed photo must not send the same edit again.
        try { await uploadItemImage(pawn._id, saved.items[index]._id, file); } catch { failed = true; }
      }
      return failed;
    },
    onSuccess: (failed) => (failed ? setImageFailed(true) : done()),
  });

  const submit = (values) => {
    if (isDirty && !reason.trim()) return setNeedReason(true);
    save.mutate(values);
  };

  if (imageFailed) {
    return (
      <Card>
        <p role="alert" className="text-sm text-danger">{t('pawnImageFailed')}</p>
        <Button className="mt-3" onClick={done}>{t('pawnGoList')}</Button>
      </Card>
    );
  }

  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(submit)}>
      {locked && <p role="status" className="text-sm text-muted">{t('pawnEditLocked')}</p>}
      <Card>
        <div className="grid gap-3 sm:grid-cols-3">
          <Input type="date" readOnly={locked} label={t('pawnDate')} error={errors.pawnDate && t(errors.pawnDate.message)} {...register('pawnDate')} />
          <Input inputMode="decimal" readOnly={locked} label={t('pawnLoan')} error={errors.loanAmount && t(errors.loanAmount.message)} {...register('loanAmount')} />
          <Input inputMode="decimal" readOnly={locked} label={`${t('pawnInterestRate')} (% ${t('pawnPerMonth')})`} error={errors.interestRate && t(errors.interestRate.message)} {...register('interestRate')} />
        </div>
      </Card>
      <PawnItems control={control} register={register} errors={errors} setFile={setFile} locked={locked} />
      <Card>
        <div className="space-y-3">
          <Input label={t('pawnNotes')} maxLength={500} {...register('notes')} />
          <Input label={t('pawnAdjReason')} maxLength={300} value={reason} error={needReason && !reason.trim() ? t('pawnAdjNeedReason') : undefined} onChange={(e) => setReason(e.target.value)} />
        </div>
      </Card>
      <ErrorText error={save.error} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => navigate(`${base}/${pawn._id}`)}>{t('cancel')}</Button>
        <Button type="submit" disabled={save.isPending}>{t(save.isPending ? 'pawnSaving' : 'save')}</Button>
      </div>
    </form>
  );
}
