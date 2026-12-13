import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout.jsx';
import Dashboard from '../pages/dashboard/Dashboard.jsx';
import Login from '../pages/auth/Login.jsx';
import Settings from '../pages/settings/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';
import ModulePlaceholder from '../components/common/ModulePlaceholder.jsx';
import { navigation } from './navigation.js';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
        {navigation.slice(1).filter(({ key }) => key !== 'settings').map(({ key, path }) => (
          <Route key={key} path={path} element={<ModulePlaceholder titleKey={key} />} />
        ))}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
