import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { saveSupplier } from '../../services/purchase.service.js';
import { ErrorText } from '../purchases/common.jsx';

const FIELDS = [['name', 'supName', true, 120], ['mobile', 'supMobile', true, 30], ['address', 'supAddress', true, 300], ['email', 'supEmail', false, 254], ['company', 'supCompany', false, 120], ['notes', 'supNotes', false, 500]];

export default function SupplierForm({ supplier, onClose }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: Object.fromEntries([...FIELDS.map(([f]) => [f, supplier?.[f] ?? '']), ['isActive', supplier?.isActive ?? true]]) });
  const [picture, setPicture] = useState({ file: null, removeImage: false });
  const done = (result) => { ['suppliers', 'supplier'].forEach((key) => client.invalidateQueries({ queryKey: [key] })); onClose(result); };
  const save = useMutation({ mutationFn: saveSupplier, onSuccess: () => done('purSaved'), onError: (error) => { if (error.imageFailed) done('imageError'); } });
  return (
    <Modal title={t(supplier ? 'supEdit' : 'supNew')} onClose={() => onClose()}>
      <form className="space-y-3" onSubmit={handleSubmit((values) => save.mutate({ ...values, ...picture, id: supplier?._id }))}>
        <ImagePicker value={supplier?.image} onChange={(file, removeImage) => setPicture({ file, removeImage })} />
        {FIELDS.map(([field, label, required, max]) => <Input key={field} label={t(label)} maxLength={max} error={errors[field] && '*'} {...register(field, { required })} />)}
        <label className="flex gap-2 text-sm"><input type="checkbox" {...register('isActive')} />{t('supActive')}</label>
        <ErrorText error={save.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onClose()}>{t('cancel')}</Button>
          <Button type="submit" disabled={save.isPending}>{t('save')}</Button>
        </div>
      </form>
    </Modal>
  );
}
