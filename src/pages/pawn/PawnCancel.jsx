import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { cancelPawn, getLedger } from '../../services/pawn.service.js';
import { ErrorText } from '../purchases/common.jsx';

// Shown only while the pawn has no payment.
export default function PawnCancel({ pawnId }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const ledger = useQuery({ queryKey: ['pawn-ledger', pawnId], queryFn: () => getLedger(pawnId), retry: false });
  const save = useMutation({
    mutationFn: () => cancelPawn({ id: pawnId, reason }),
    onSuccess: () => { setOpen(false); client.invalidateQueries(); },
  });
  if (!ledger.data || ledger.data.payments.length) return null;

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>{t('pawnCancelButton')}</Button>
      {open && (
        <Modal title={t('pawnCancelButton')} onClose={() => setOpen(false)}>
          <div className="space-y-3">
            <p className="text-sm">{t('pawnCancelHint')}</p>
            <Input label={t('pawnAdjReason')} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
            <ErrorText error={save.error} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setOpen(false)}>{t('cancel')}</Button>
              <Button disabled={!reason.trim() || save.isPending} onClick={() => save.mutate()}>{t('pawnCancelConfirm')}</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
