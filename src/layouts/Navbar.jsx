import { useState } from 'react';
import { LogOut, Menu } from 'lucide-react';
import LanguageSwitcher from '../components/common/LanguageSwitcher.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useLanguage } from '../hooks/useLanguage.js';
export default function Navbar({ onMenu }) {
  const { language, t } = useLanguage();
  const { user, logout } = useAuth();
  const [failed, setFailed] = useState(false);
  const signOut = () => logout().catch(() => setFailed(true));
  const today = new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'long', timeZone: 'Asia/Dhaka' }).format(new Date());
  return (
    <div className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-line bg-card px-4">
      <button type="button" className="lg:hidden" onClick={onMenu} aria-label={t('menu')}><Menu /></button>
      <span className="hidden text-sm text-muted sm:block">{today}</span>
      <div className="ml-auto flex items-center gap-3">
        {failed && <span role="alert" className="text-sm text-danger">{t('logoutFailed')}</span>}
        <span className="hidden text-sm md:block">{user?.name} ({t(`role_${user?.role}`)})</span>
        <LanguageSwitcher />
        <button type="button" onClick={signOut} className="flex items-center gap-1 rounded-lg border border-danger-line px-3 py-1 text-sm font-medium text-danger hover:bg-danger-tint">
          <LogOut size={16} />{t('logout')}
        </button>
      </div>
    </div>
  );
}