import { useId } from 'react';
import { control } from '../inventory/shared.jsx';

export const GENDERS = ['male', 'female', 'other'];
export const TYPES = ['full_time', 'part_time', 'contract', 'temporary'];
export const STATUSES = ['active', 'inactive', 'resigned', 'terminated'];

export const formatDate = (value, language) => (value
  ? new Date(value).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })
  : '-');

// A labelled <select> or <textarea>, styled like Input.
export function Field({ as: Tag = 'select', label, error, ...props }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <Tag id={id} aria-invalid={!!error} className={`${control} w-full`} {...props} />
      {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}
