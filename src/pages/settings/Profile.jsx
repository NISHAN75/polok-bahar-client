import { useState } from 'react';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { changeImage } from '../../services/image.service.js';

export default function Profile() {
  const { t } = useLanguage();
  const { user, updateUser } = useAuth();
  const [change, setChange] = useState(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  const save = async () => {
    setPending(true);
    setMessage('');
    try {
      const { data } = await changeImage('/users/me/avatar', change.file);
      updateUser({ avatar: data.avatar });
      setChange(null);
      setMessage('saved');
    } catch { setMessage('imageError'); }
    setPending(false);
  };

  return (
    <PageContainer>
      <PageHeader title={t('profile')} subtitle={`${user.name} · ${user.email}`} />
      <Card>
        <ImagePicker value={user.avatar} onChange={(file) => { setMessage(''); setChange({ file }); }} />
        <Button className="mt-4" disabled={!change || pending} onClick={save}>{t(pending ? 'loading' : 'save')}</Button>
        {message && <p role="status" className="mt-3 text-sm">{t(message)}</p>}
      </Card>
    </PageContainer>
  );
}