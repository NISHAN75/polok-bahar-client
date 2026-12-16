import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { deleteItem, updateItem } from '../../services/item.service.js';
import { itemRow, toApiItems } from './itemSchema.js';

const units = ['vori', 'ana', 'roti', 'point'];

// Edit and delete buttons for one piece. Only pieces in stock can be changed.
export default function ItemActions({ item, productId, onDone }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState(null); // 'edit' | 'remove' | null
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(itemRow) });
  const mutation = useMutation({
    mutationFn: (values) => (values ? updateItem(item._id, toApiItems([values])[0]) : deleteItem(item._id)),
    onSuccess: async (data, values) => {
      await queryClient.invalidateQueries({ queryKey: ['products', productId] });
      setDialog(null);
      onDone(values ? 'iUpdated' : 'iRemoved');
    },
  });
  const can = (action) => user.permissions.includes(`products:${action}`);
  if (item.status !== 'in_stock') return '-';

  const open = (type) => {
    mutation.reset();
    onDone('');
    if (type === 'edit') reset({ ...Object.fromEntries(units.map((u) => [u, String(item.net[u])])), barcode: item.barcode });
    setDialog(type);
  };
  const close = () => setDialog(null);
  const weightError = (errors.vori ?? errors.ana ?? errors.roti ?? errors.point)?.message;
  const failure = mutation.isError && <p role="alert" className="text-sm text-danger">{t(mutation.error.response?.status === 409 && dialog === 'edit' ? 'iDupServer' : 'failed')}</p>;

  return (
    <div className="flex gap-1">
      {can('update') && <button type="button" onClick={() => open('edit')} title={t('edit')} aria-label={t('edit')} className="rounded p-1 hover:bg-tint"><Pencil size={16} /></button>}
      {can('delete') && <button type="button" onClick={() => open('remove')} title={t('remove')} aria-label={t('remove')} className="rounded p-1 text-danger hover:bg-danger-tint"><Trash2 size={16} /></button>}

      {dialog === 'edit' && (
        <Modal title={t('iEditPiece')} onClose={close}>
          <form noValidate onSubmit={handleSubmit((values) => { if (!mutation.isPending) mutation.mutate(values); })} className="space-y-3 whitespace-normal">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {units.map((u) => <Input key={u} inputMode="numeric" label={t(`u_${u}`)} {...register(u)} />)}
            </div>
            {weightError && <p role="alert" className="text-sm text-danger">{t(weightError)}</p>}
            <Input label={t('pBarcode')} error={errors.barcode && t(errors.barcode.message)} {...register('barcode')} />
            {failure}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={close}>{t('cancel')}</Button>
              <Button type="submit" disabled={mutation.isPending}>{t('save')}</Button>
            </div>
          </form>
        </Modal>
      )}

      {dialog === 'remove' && (
        <Modal title={t('iConfirmRemove')} onClose={close}>
          <div className="space-y-3 whitespace-normal">
            <p>{t('iPiece')} {item.serial}{item.barcode && ` (${item.barcode})`}</p>
            {failure}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={close}>{t('cancel')}</Button>
              <Button disabled={mutation.isPending} onClick={() => mutation.mutate(null)}>{t('remove')}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}