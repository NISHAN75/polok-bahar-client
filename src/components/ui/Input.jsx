import { useId } from 'react';
export default function Input({ label, error, ...props }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={id} aria-invalid={!!error} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2" {...props} />
      {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
