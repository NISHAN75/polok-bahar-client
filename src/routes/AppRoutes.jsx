import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout.jsx';
import Dashboard from '../pages/dashboard/Dashboard.jsx';
import Login from '../pages/auth/Login.jsx';
import Settings from '../pages/settings/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';
import ModulePlaceholder from '../components/common/ModulePlaceholder.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import { navigation } from './navigation.js';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<ProtectedRoute module="dashboard"><Dashboard /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute module="settings"><Settings /></ProtectedRoute>} />
        {navigation.slice(1).filter(({ key }) => key !== 'settings').map(({ key, path, module }) => (
          <Route key={key} path={path} element={<ProtectedRoute module={module}><ModulePlaceholder titleKey={key} /></ProtectedRoute>} />
        ))}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}