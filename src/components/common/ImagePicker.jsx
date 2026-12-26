import { Camera, ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage.js';
import Button from '../ui/Button.jsx';
import CameraCapture from './CameraCapture.jsx';

// value: saved URL. onChange(file, remove).
export default function ImagePicker({ value, onChange }) {
  const { t } = useLanguage();
  const [preview, setPreview] = useState('');
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState('');
  const [camera, setCamera] = useState(false);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const shown = preview || (removed ? '' : value);

  const take = (file) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) return setError('badImage');
    setError('');
    setPreview(URL.createObjectURL(file));
    onChange(file, false);
  };
  const pick = (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) take(file);
  };
  const remove = () => { setPreview(''); setRemoved(true); onChange(null, true); };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {shown ? <img src={shown} alt="" className="h-20 w-20 rounded-lg object-cover" /> : <ImageOff className="h-20 w-20 p-5 text-muted" aria-hidden="true" />}
      <label className="text-sm font-medium">{t('chooseImage')}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="mt-1 block max-w-56 text-sm" />
      </label>
      <Button variant="secondary" onClick={() => setCamera(true)}><Camera size={16} className="mr-1 inline" aria-hidden="true" />{t('takePhoto')}</Button>
      {shown && <Button variant="secondary" onClick={remove}>{t('removeImage')}</Button>}
      {error && <p role="alert" className="w-full text-sm text-danger">{t(error)}</p>}
      {camera && <CameraCapture onCapture={take} onClose={() => setCamera(false)} />}
    </div>
  );
}