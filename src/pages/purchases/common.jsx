import { useLanguage } from '../../hooks/useLanguage.js';

export const STATUS = { draft: 'purDraft', confirmed: 'purConfirmed', cancelled: 'purCancelled' };
export function ErrorText({ error }) {
  const { t } = useLanguage();
  return error ? <p role="alert" className="text-sm text-danger">{error.response?.data?.message ?? t('failed')}</p> : null;
}
