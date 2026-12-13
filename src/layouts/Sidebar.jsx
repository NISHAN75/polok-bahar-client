import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { navigation } from '../routes/navigation.js';
import { useAuth } from '../hooks/useAuth.js';
import { useLanguage } from '../hooks/useLanguage.js';
export default function Sidebar({ open, onClose }) {
  const { t } = useLanguage();
  const { can } = useAuth();
  return (
    <>
      {open && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-sidebar text-on-dark-muted lg:visible lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'}`}>
        <div className="flex items-start justify-between border-b border-accent/40 p-5">
          <p className="text-lg font-bold text-accent">Polok Bahar<span className="block text-sm font-medium text-on-dark">Jewellers</span></p>
          <button type="button" className="lg:hidden" onClick={onClose} aria-label={t('close')}><X /></button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          {navigation.filter((entry) => can(entry.module)).map(({ key, path, icon: Icon }) => (
            <NavLink key={key} to={path} end={path === '/'} onClick={onClose}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-primary font-semibold text-on-primary' : 'hover:bg-white/10'}`}>
              <Icon size={18} aria-hidden="true" />{t(key)}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}