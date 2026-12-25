import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { saveCustomer } from '../../services/customer.service.js';
import { ErrorText } from '../purchases/common.jsx';

// Bangla digits are accepted; the server normalizes the number and has the final say.
const MOBILE = /^\+?[0-9০-৯][0-9০-৯ ()-]{5,29}$/;
const text = z.string().trim();
const schema = z.object({
  name: text.min(1, 'cusNameRequired'),
  mobile: text.regex(MOBILE, 'cusBadMobile'),
  altMobile: text.refine((v) => !v || MOBILE.test(v), 'cusBadMobile'),
  address: text,
  email: text.refine((v) => !v || /^\S+@\S+\.\S+$/.test(v), 'cusBadEmail'),
  type: text,
  notes: text,
});

const FIELDS = [['name', 'cusName', 120], ['mobile', 'cusMobile', 30], ['altMobile', 'cusAltMobile', 30], ['address', 'cusAddress', 300], ['email', 'cusEmail', 254], ['type', 'cusType', 40], ['notes', 'cusNotes', 500]];

export default function CustomerForm({ customer, onClose }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: Object.fromEntries(FIELDS.map(([f]) => [f, customer?.[f] ?? ''])) });
  const [file, setFile] = useState(null);
  const done = (result) => { ['customers', 'customer'].forEach((key) => client.invalidateQueries({ queryKey: [key] })); onClose(result); };
  const save = useMutation({ mutationFn: saveCustomer, onSuccess: () => done('cusSaved'), onError: (error) => { if (error.imageFailed) done('imageError'); } });
  const duplicate = save.error?.response?.status === 409;
  // The server message ends with ": <name of the existing customer>".
  const owner = duplicate ? save.error.response.data.message.split('exists: ')[1] : '';

  return (
    <Modal title={t(customer ? 'cusEdit' : 'cusNew')} onClose={() => onClose()}>
      <form className="space-y-3" noValidate onSubmit={handleSubmit((values) => save.mutate({ ...values, file, id: customer?._id }))}>
        {/* An existing customer's photo is changed on the details page. */}
        {!customer && <ImagePicker onChange={setFile} />}
        {FIELDS.map(([field, label, max]) => <Input key={field} label={t(label)} maxLength={max} error={errors[field] && t(errors[field].message)} {...register(field)} />)}
        {duplicate
          ? <p role="alert" className="text-sm text-danger">{t('cusDuplicate')}{owner && `: ${owner}`}</p>
          : <ErrorText error={save.error} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onClose()}>{t('cancel')}</Button>
          <Button type="submit" disabled={save.isPending}>{t('save')}</Button>
        </div>
      </form>
    </Modal>
  );
}