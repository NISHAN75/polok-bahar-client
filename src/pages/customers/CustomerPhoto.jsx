import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { changeImage } from '../../services/image.service.js';

export default function CustomerPhoto({ customer, canManage }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const [change, setChange] = useState(null);
  const [version, setVersion] = useState(0);
  const save = useMutation({
    mutationFn: (file) => changeImage(`/customers/${customer._id}/photo`, file),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['customer', customer._id] });
      setChange(null);
      setVersion((v) => v + 1); // resets the picker's preview
    },
  });

  if (!canManage) {
    return customer.photo ? <Card><img src={customer.photo} alt={customer.name} className="h-32 w-32 rounded-lg object-cover" /></Card> : null;
  }

  return (
    <Card>
      <ImagePicker key={version} value={customer.photo} onChange={(file) => { save.reset(); setChange({ file }); }} />
      <Button className="mt-4" disabled={!change || save.isPending} onClick={() => save.mutate(change.file)}>{t(save.isPending ? 'loading' : 'save')}</Button>
      {save.isSuccess && <p role="status" className="mt-3 text-sm">{t('saved')}</p>}
      {save.isError && <p role="alert" className="mt-3 text-sm text-danger">{t('imageError')}</p>}
    </Card>
  );
}