import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { changeImage } from '../../services/image.service.js';

export default function ShopLogo({ logo, canManage }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const [change, setChange] = useState(null);
  const [version, setVersion] = useState(0);
  const save = useMutation({
    mutationFn: (file) => changeImage('/settings/logo', file),
    onSuccess: async () => {
      await Promise.all(['settings', 'appSettings'].map((key) => client.invalidateQueries({ queryKey: [key] })));
      setChange(null);
      setVersion((v) => v + 1);
    },
  });
  return (
    <Card title={t('setLogo')}>
      {canManage ? (
        <>
          <ImagePicker key={version} value={logo} onChange={(file) => { save.reset(); setChange({ file }); }} />
          <Button className="mt-3" disabled={!change || save.isPending} onClick={() => save.mutate(change.file)}>{t(save.isPending ? 'loading' : 'save')}</Button>
          {save.isSuccess && <p role="status" className="mt-2 text-sm">{t('saved')}</p>}
          {save.isError && <p role="alert" className="mt-2 text-sm text-danger">{t('imageError')}</p>}
        </>
      ) : logo ? <img src={logo} alt="" className="h-24 w-24 object-contain" /> : <p className="text-sm text-muted">-</p>}
    </Card>
  );
}
