import { Camera, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import CameraCapture from '../../components/common/CameraCapture.jsx';
import Button from '../../components/ui/Button.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';

const MAX = 5;

// existing: saved images. onChange({ removeIds, files }) is read when the form is saved.
export default function ProductImages({ existing = [], onChange }) {
  const { t } = useLanguage();
  const [removed, setRemoved] = useState([]);
  const [added, setAdded] = useState([]);
  const [error, setError] = useState('');
  const [camera, setCamera] = useState(false);
  const latest = useRef([]);
  useEffect(() => { latest.current = added; }, [added]);
  useEffect(() => () => latest.current.forEach((item) => URL.revokeObjectURL(item.preview)), []);

  const kept = existing.filter((image) => !removed.includes(image._id));
  const update = (nextRemoved, nextAdded) => {
    setRemoved(nextRemoved);
    setAdded(nextAdded);
    onChange({ removeIds: nextRemoved, files: nextAdded.map((item) => item.file) });
  };
  const addFiles = (files) => {
    const room = MAX - kept.length - added.length;
    if (files.some((f) => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 5 * 1024 * 1024)) return setError('badImage');
    if (files.length > room) return setError('pMax');
    setError('');
    update(removed, [...added, ...files.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  };
  const pick = (event) => {
    const files = [...event.target.files];
    event.target.value = '';
    addFiles(files);
  };
  const drop = (item) => { URL.revokeObjectURL(item.preview); update(removed, added.filter((a) => a !== item)); };
  const tile = (key, src, onRemove) => (
    <li key={key} className="relative">
      <img src={src} alt="" referrerPolicy="no-referrer" className="h-20 w-20 rounded-lg object-cover" />
      <button type="button" onClick={onRemove} aria-label={t('removeImage')} className="absolute -right-2 -top-2 rounded-full bg-card p-1 shadow"><X size={14} /></button>
    </li>
  );
  return (
    <div>
      <p className="mb-1 text-sm font-medium">{t('pImages')} ({kept.length + added.length}/{MAX})</p>
      <ul className="flex flex-wrap gap-3">
        {kept.map((image) => tile(image._id, image.url, () => update([...removed, image._id], added)))}
        {added.map((item) => tile(item.preview, item.preview, () => drop(item)))}
      </ul>
      {kept.length + added.length < MAX && (
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <label className="text-sm">{t('pAddImages')}
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={pick} className="mt-1 block max-w-full text-sm" />
          </label>
          <Button variant="secondary" onClick={() => setCamera(true)}><Camera size={16} className="mr-1 inline" aria-hidden="true" />{t('takePhoto')}</Button>
        </div>
      )}
      {camera && <CameraCapture onCapture={(file) => addFiles([file])} onClose={() => setCamera(false)} />}
      {error && <p role="alert" className="mt-1 text-sm text-danger">{t(error)}</p>}
    </div>
  );
}