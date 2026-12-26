import { useEffect, useRef } from 'react';

// Native dialog: traps focus and closes with Escape.
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(event) => { event.preventDefault(); event.stopPropagation(); onClose(); }}
      className="m-auto max-h-[90vh] w-[min(32rem,92vw)] overflow-y-auto rounded-xl bg-card p-5 text-ink backdrop:bg-black/50">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </dialog>
  );
}