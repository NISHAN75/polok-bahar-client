import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { createItems } from '../../services/item.service.js';
import ItemRows from './ItemRows.jsx';
import { blankItem, itemList, noDuplicateBarcodes, toApiItems } from './itemSchema.js';

const schema = z.object({ items: itemList }).refine((v) => noDuplicateBarcodes(v.items), { path: ['items'], message: 'iDupBarcode' });

// Adds more pieces to a product that already exists.
export default function AddItems({ productId, onDone, onCancel }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { register, handleSubmit, control, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { items: [{ ...blankItem }] } });
  const mutation = useMutation({
    mutationFn: (rows) => createItems(productId, toApiItems(rows)),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['products', productId] }); onDone(); },
  });
  return (
    <Card title={t('iAddMore')}>
      <form noValidate onSubmit={handleSubmit(({ items }) => { if (!mutation.isPending) mutation.mutate(items); })} className="space-y-4">
        <ItemRows control={control} register={register} errors={errors} />
        {mutation.isError && <p role="alert" className="text-sm text-danger">{t(mutation.error.response?.status === 409 ? 'iDupServer' : 'failed')}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
          <Button type="submit" disabled={mutation.isPending}>{t(mutation.isPending ? 'loading' : 'save')}</Button>
        </div>
      </form>
    </Card>
  );
}
