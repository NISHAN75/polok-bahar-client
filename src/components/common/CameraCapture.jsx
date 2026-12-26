import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage.js';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';

const MAX_SIDE = 1600; // keeps the file well under the 5 MB limit

// Live camera. onCapture(file) gets a JPEG File, the same kind of value as a gallery pick.
export default function CameraCapture({ onCapture, onClose }) {
  const { t } = useLanguage();
  const video = useRef(null);
  const [facing, setFacing] = useState('environment'); // back camera on a phone
  const [ready, setReady] = useState(false);
  const [shot, setShot] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stream;
    let closed = false;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());
    setReady(false);
    setError('');
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1600 } }, audio: false });
        if (closed) return stop();
        video.current.srcObject = stream;
      } catch {
        if (!closed) setError('cameraError');
      }
    };
    start();
    return () => { closed = true; stop(); }; // turns the camera off
  }, [facing]);

  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.url); }, [shot]);

  const capture = () => {
    const { videoWidth: width, videoHeight: height } = video.current;
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext('2d').drawImage(video.current, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return setError('cameraError');
      const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setShot({ file, url: URL.createObjectURL(blob) });
    }, 'image/jpeg', 0.85);
  };
  const use = () => { onCapture(shot.file); onClose(); };

  return (
    <Modal title={t('takePhoto')} onClose={onClose}>
      {error && <p role="alert" className="mb-3 text-sm text-danger">{t(error)}</p>}
      {/* The video stays mounted so that Retake can show the camera again. */}
      <video ref={video} autoPlay playsInline muted onLoadedMetadata={() => setReady(true)} className={`w-full rounded-lg bg-black ${shot || error ? 'hidden' : ''}`} />
      {shot && <img src={shot.url} alt="" className="w-full rounded-lg" />}
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>{t('cancel')}</Button>
        {shot ? (
          <>
            <Button variant="secondary" onClick={() => setShot(null)}>{t('retake')}</Button>
            <Button onClick={use}>{t('usePhoto')}</Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}>{t('switchCamera')}</Button>
            <Button disabled={!ready || !!error} onClick={capture}>{t('capture')}</Button>
          </>
        )}
      </div>
    </Modal>
  );
}