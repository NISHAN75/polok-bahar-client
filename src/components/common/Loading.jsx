import { LoaderCircle } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage.js';
export default function Loading() {
  const { t } = useLanguage();
  return <div role="status" className="flex justify-center gap-2 p-8"><LoaderCircle className="animate-spin" />{t('loading')}</div>;
}
