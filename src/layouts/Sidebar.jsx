import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { navigation } from '../routes/navigation.js';
import { useLanguage } from '../hooks/useLanguage.js';
export default function Sidebar({ open, onClose }) {
  const { t } = useLanguage();
  return (
    <>
      {open && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-side text-stone-300 lg:visible lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'}`}>
        <div className="flex items-start justify-between border-b border-gold/40 p-5">
          <p className="text-lg font-bold text-gold">Polok Bahar<span className="block text-sm font-medium text-white">Jewellers</span></p>
          <button type="button" className="lg:hidden" onClick={onClose} aria-label={t('close')}><X /></button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          {navigation.map(({ key, path, icon: Icon }) => (
            <NavLink key={key} to={path} end={path === '/'} onClick={onClose}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-gold font-semibold text-ink' : 'hover:bg-white/10'}`}>
              <Icon size={18} aria-hidden="true" />{t(key)}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
