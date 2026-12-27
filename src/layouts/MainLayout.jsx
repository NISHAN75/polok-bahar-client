import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage.js';
import { useSettings } from '../hooks/useSettings.js';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
export default function MainLayout() {
  const [open, setOpen] = useState(false);
  const { setShopDefault } = useLanguage();
  const defaultLanguage = useSettings()?.regional.defaultLanguage;
  useEffect(() => { if (defaultLanguage) setShopDefault(defaultLanguage); }, [defaultLanguage, setShopDefault]);
  return (
    <div className="min-h-screen lg:pl-64 print:pl-0">
      <div className="contents print:hidden">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <Navbar onMenu={() => setOpen(true)} />
      </div>
      <main><Outlet /></main>
    </div>
  );
}
