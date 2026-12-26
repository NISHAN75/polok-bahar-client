import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ImageOff } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { createPawn, uploadItemImage } from '../../services/pawn.service.js';
import CustomerForm from '../customers/CustomerForm.jsx';
import { ErrorText } from '../purchases/common.jsx';
import CustomerPicker from '../sales/CustomerPicker.jsx';
import PawnItems from './PawnItems.jsx';
import { newPawnItem, pawnSchema, toApiPawn, todayDhaka } from './pawnSchema.js';
import { usePawnBook } from './usePawnBook.js';

export default function PawnForm() {
  const { book, base } = usePawnBook();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [customer, setCustomer] = useState(null);
  const [customerError, setCustomerError] = useState(false);
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [createdHint, setCreatedHint] = useState(false);
  const [failedImages, setFailedImages] = useState(0);
  const files = useRef({}); // item uid -> chosen image file
  const setFile = (uid, file) => { if (!uid) return; if (file) files.current[uid] = file; else delete files.current[uid]; };
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(pawnSchema),
    defaultValues: { pawnDate: todayDhaka(), loanAmount: '', interestRate: '4', notes: '', items: [newPawnItem()] },
  });

  const save = useMutation({
    mutationFn: async (values) => {
      const pawn = await createPawn({ ...toApiPawn(customer._id, values), book });
      let failed = 0;
      // The pawn is saved first; then each item's photo or sketch is uploaded.
      for (const [index, row] of values.items.entries()) {
        const file = files.current[row.uid];
        if (!file) continue;
        try { await uploadItemImage(pawn._id, pawn.items[index]._id, file); } catch { failed += 1; }
      }
      return failed;
    },
    onSuccess: (failed) => {
      client.invalidateQueries({ queryKey: ['pawns'] });
      if (failed) setFailedImages(failed); else navigate(base);
    },
  });

  const submit = (values) => {
    if (!customer) return setCustomerError(true);
    save.mutate(values);
  };

  if (failedImages) {
    return (
      <PageContainer>
        <PageHeader title={t('pawnEntryTitle')} />
        <Card>
          <p role="alert" className="text-sm text-danger">{t('pawnImageFailed')}</p>
          <Button className="mt-3" onClick={() => navigate(base)}>{t('pawnGoList')}</Button>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader title={t('pawnEntryTitle')} />
      <form noValidate className="space-y-4" onSubmit={handleSubmit(submit)}>
        <Card>
          <h3 className="mb-3 font-semibold">{t('pawnCustomer')}</h3>
          {customer ? (
            <div className="flex flex-wrap items-center gap-3">
              {customer.photo ? <img src={customer.photo} alt="" className="h-20 w-20 rounded-lg object-cover" /> : <ImageOff className="h-20 w-20 p-5 text-muted" aria-hidden="true" />}
              <div className="text-sm">
                <p className="font-semibold">{customer.name}</p>
                <p>{customer.mobile}</p>
                {!customer.photo && <p className="text-muted">{t('pawnNoPhoto')}</p>}
              </div>
              <Button variant="secondary" onClick={() => setCustomer(null)}>{t('posChange')}</Button>
            </div>
          ) : (
            <div className="space-y-2">
              <CustomerPicker onPick={(c) => { setCustomer(c); setCustomerError(false); setCreatedHint(false); }} />
              <Button variant="secondary" onClick={() => setAddingCustomer(true)}>{t('pawnNewCustomer')}</Button>
              {createdHint && <p role="status" className="text-sm text-muted">{t('pawnFindNew')}</p>}
              {customerError && <p role="alert" className="text-sm text-danger">{t('pawnNeedCustomer')}</p>}
            </div>
          )}
        </Card>

        <Card>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input type="date" label={t('pawnDate')} error={errors.pawnDate && t(errors.pawnDate.message)} {...register('pawnDate')} />
            <Input inputMode="decimal" label={t('pawnLoan')} placeholder="0" error={errors.loanAmount && t(errors.loanAmount.message)} {...register('loanAmount')} />
            <Input inputMode="decimal" label={`${t('pawnInterestRate')} (% ${t('pawnPerMonth')})`} error={errors.interestRate && t(errors.interestRate.message)} {...register('interestRate')} />
          </div>
        </Card>

        <PawnItems control={control} register={register} errors={errors} setFile={setFile} />

        <Card>
          <Input label={t('pawnNotes')} maxLength={500} error={errors.notes && t(errors.notes.message)} {...register('notes')} />
        </Card>

        <ErrorText error={save.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => navigate(base)}>{t('cancel')}</Button>
          <Button type="submit" disabled={save.isPending}>{t(save.isPending ? 'pawnSaving' : 'pawnSave')}</Button>
        </div>
      </form>
      {addingCustomer && <CustomerForm onClose={(ok) => { setAddingCustomer(false); if (ok) setCreatedHint(true); }} />}
    </PageContainer>
  );
}