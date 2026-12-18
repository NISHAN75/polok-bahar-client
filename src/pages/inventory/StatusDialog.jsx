import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { changeItemStatus } from '../../services/inventory.service.js';
import { control } from './shared.jsx';

export default function StatusDialog({ item, onClose }) {
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const options = ['in_stock', 'sold', 'damaged', 'lost'].filter((s) => s !== item.status);
  const [status, setStatus] = useState(options[0]);
  const [note, setNote] = useState('');
  const [missing, setMissing] = useState(false);
  const mutation = useMutation({
    mutationFn: changeItemStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      onClose();
    },
  });
  const save = () => {
    if (!note.trim()) return setMissing(true);
    if (!mutation.isPending) mutation.mutate({ id: item._id, status, note });
  };

  return (
    <Modal title={t('invChange')} onClose={onClose}>
      <div className="space-y-3">
        <p>{item.productName[language]} ({item.sku}) #{item.serial}</p>
        <label className="block text-sm font-medium">{t('invNewStatus')}
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${control} mt-1 w-full`}>
            {options.map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">{t('invNote')}
          <textarea rows={3} maxLength={300} value={note} onChange={(e) => { setNote(e.target.value); setMissing(false); }} className={`${control} mt-1 w-full`} />
        </label>
        {missing && <p role="alert" className="text-sm text-danger">{t('invNeedNote')}</p>}
        {mutation.isError && <p role="alert" className="text-sm text-danger">{t(mutation.error.response?.status === 409 ? 'invConflict' : 'failed')}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>{t('cancel')}</Button>
          <Button disabled={mutation.isPending} onClick={save}>{t('save')}</Button>
        </div>
      </div>
    </Modal>
  );
}