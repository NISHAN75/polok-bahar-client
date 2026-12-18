import { Route, Routes } from 'react-router-dom';
import ModulePlaceholder from '../components/common/ModulePlaceholder.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import NotFound from '../pages/NotFound.jsx';
import Login from '../pages/auth/Login.jsx';
import Dashboard from '../pages/dashboard/Dashboard.jsx';
import GoldRates from '../pages/goldRate/GoldRates.jsx';
import Inventory from '../pages/inventory/Inventory.jsx';
import Categories from '../pages/products/Categories.jsx';
import ProductDetails from '../pages/products/ProductDetails.jsx';
import ProductFormPage from '../pages/products/ProductFormPage.jsx';
import Products from '../pages/products/Products.jsx';
import Profile from '../pages/settings/Profile.jsx';
import Settings from '../pages/settings/Settings.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import { navigation } from './navigation.js';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<ProtectedRoute module="dashboard"><Dashboard /></ProtectedRoute>} />
        <Route path="/categories" element={<ProtectedRoute module="categories"><Categories /></ProtectedRoute>} />
        <Route path="/gold-rate" element={<ProtectedRoute module="goldRate"><GoldRates /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute module="products"><Products /></ProtectedRoute>} />
        <Route path="/products/new" element={<ProtectedRoute module="products"><ProductFormPage /></ProtectedRoute>} />
        <Route path="/products/:id" element={<ProtectedRoute module="products"><ProductDetails /></ProtectedRoute>} />
        <Route path="/products/:id/edit" element={<ProtectedRoute module="products"><ProductFormPage /></ProtectedRoute>} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/inventory" element={<ProtectedRoute module="inventory"><Inventory /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute module="settings"><Settings /></ProtectedRoute>} />
        {navigation.slice(1).filter(({ key }) => !['settings', 'categories', 'goldRate', 'products' , 'inventory'].includes(key)).map(({ key, path, module }) => (
          <Route key={key} path={path} element={<ProtectedRoute module={module}><ModulePlaceholder titleKey={key} /></ProtectedRoute>} />
        ))}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}