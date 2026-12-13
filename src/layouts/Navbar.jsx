import { Menu } from 'lucide-react';
import LanguageSwitcher from '../components/common/LanguageSwitcher.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
export default function Navbar({ onMenu }) {
  const { language, t } = useLanguage();
  const today = new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'long', timeZone: 'Asia/Dhaka' }).format(new Date());
  return (
    <div className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-stone-200 bg-white px-4">
      <button type="button" className="lg:hidden" onClick={onMenu} aria-label={t('menu')}><Menu /></button>
      <span className="hidden text-sm text-stone-600 sm:block">{today}</span>
      <div className="ml-auto"><LanguageSwitcher /></div>
    </div>
  );
}
