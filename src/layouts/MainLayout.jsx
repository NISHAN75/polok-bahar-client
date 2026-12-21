import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
export default function MainLayout() {
  const [open, setOpen] = useState(false);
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
