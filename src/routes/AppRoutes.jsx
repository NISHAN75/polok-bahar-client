import { Navigate, Route, Routes } from 'react-router-dom';
import ModulePlaceholder from '../components/common/ModulePlaceholder.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import NotFound from '../pages/NotFound.jsx';
import Accounting from '../pages/accounting/Accounting.jsx';
import Expenses from '../pages/accounting/Expenses.jsx';
import Login from '../pages/auth/Login.jsx';
import CustomerDetails from '../pages/customers/CustomerDetails.jsx';
import Customers from '../pages/customers/Customers.jsx';
import Dashboard from '../pages/dashboard/Dashboard.jsx';
import EmployeeDetails from '../pages/employees/EmployeeDetails.jsx';
import EmployeeForm from '../pages/employees/EmployeeForm.jsx';
import Employees from '../pages/employees/Employees.jsx';
import GoldRates from '../pages/goldRate/GoldRates.jsx';
import Inventory from '../pages/inventory/Inventory.jsx';
import PawnDetails from '../pages/pawn/PawnDetails.jsx';
import PawnEdit from '../pages/pawn/PawnEdit.jsx';
import PawnForm from '../pages/pawn/PawnForm.jsx';
import PawnStatements from '../pages/pawn/PawnStatements.jsx';
import Pawns from '../pages/pawn/Pawns.jsx';
import PaymentReceipt from '../pages/pawn/PaymentReceipt.jsx';
import Categories from '../pages/products/Categories.jsx';
import ProductDetails from '../pages/products/ProductDetails.jsx';
import ProductFormPage from '../pages/products/ProductFormPage.jsx';
import Products from '../pages/products/Products.jsx';
import PurchaseDetails from '../pages/purchases/PurchaseDetails.jsx';
import PurchaseForm from '../pages/purchases/PurchaseForm.jsx';
import Purchases from '../pages/purchases/Purchases.jsx';
import Reports from '../pages/reports/Reports.jsx';
import InvoiceView from '../pages/sales/InvoiceView.jsx';
import Pos from '../pages/sales/Pos.jsx';
import Profile from '../pages/settings/Profile.jsx';
import Settings from '../pages/settings/Settings.jsx';
import SupplierDetails from '../pages/suppliers/SupplierDetails.jsx';
import Suppliers from '../pages/suppliers/Suppliers.jsx';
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
        <Route path="/products2" element={<ProtectedRoute module="products"><Products /></ProtectedRoute>} />
        <Route path="/products2/new" element={<ProtectedRoute module="products"><ProductFormPage /></ProtectedRoute>} />
        <Route path="/products2/:id" element={<ProtectedRoute module="products"><ProductDetails /></ProtectedRoute>} />
        <Route path="/products2/:id/edit" element={<ProtectedRoute module="products"><ProductFormPage /></ProtectedRoute>} />
        <Route path="/sales" element={<ProtectedRoute module="sales"><Navigate to="/sales/pos" replace /></ProtectedRoute>} />
        <Route path="/sales/pos" element={<ProtectedRoute permission="sales:create"><Pos /></ProtectedRoute>} />
        <Route path="/sales/reports" element={<Navigate to="/reports" replace />} />
        <Route path="/sales/:id" element={<ProtectedRoute module="sales"><InvoiceView /></ProtectedRoute>} />
        <Route path="/customers" element={<ProtectedRoute module="customers"><Customers /></ProtectedRoute>} />
        <Route path="/customers/:id" element={<ProtectedRoute module="customers"><CustomerDetails /></ProtectedRoute>} />
        <Route path="/suppliers" element={<ProtectedRoute module="suppliers"><Suppliers /></ProtectedRoute>} />
        <Route path="/suppliers/:id" element={<ProtectedRoute module="suppliers"><SupplierDetails /></ProtectedRoute>} />
        <Route path="/purchases" element={<ProtectedRoute module="purchases"><Purchases /></ProtectedRoute>} />
        <Route path="/purchases/:id" element={<ProtectedRoute module="purchases"><PurchaseDetails /></ProtectedRoute>} />
        <Route path="/purchases/new" element={<ProtectedRoute permission="purchases:manage"><PurchaseForm /></ProtectedRoute>} />
        <Route path="/purchases/:id/edit" element={<ProtectedRoute permission="purchases:manage"><PurchaseForm /></ProtectedRoute>} />
        <Route path="/pawn" element={<ProtectedRoute module="pawn"><Pawns /></ProtectedRoute>} />
        <Route path="/pawn/new" element={<ProtectedRoute permission="pawn:manage"><PawnForm /></ProtectedRoute>} />
        <Route path="/pawn/statements" element={<ProtectedRoute module="pawn"><PawnStatements /></ProtectedRoute>} />
        <Route path="/pawn/:id/payments/:paymentId/receipt" element={<ProtectedRoute module="pawn"><PaymentReceipt /></ProtectedRoute>} />
        <Route path="/pawn/:id/edit" element={<ProtectedRoute permission="pawn:editPayment"><PawnEdit /></ProtectedRoute>} />
        <Route path="/pawn/:id" element={<ProtectedRoute module="pawn"><PawnDetails /></ProtectedRoute>} />
        <Route path="/pawn2" element={<ProtectedRoute module="pawn"><Pawns /></ProtectedRoute>} />
        <Route path="/pawn2/new" element={<ProtectedRoute permission="pawn:manage"><PawnForm /></ProtectedRoute>} />
        <Route path="/pawn2/statements" element={<ProtectedRoute module="pawn"><PawnStatements /></ProtectedRoute>} />
        <Route path="/pawn2/:id/payments/:paymentId/receipt" element={<ProtectedRoute module="pawn"><PaymentReceipt /></ProtectedRoute>} />
        <Route path="/pawn2/:id/edit" element={<ProtectedRoute permission="pawn:editPayment"><PawnEdit /></ProtectedRoute>} />
        <Route path="/pawn2/:id" element={<ProtectedRoute module="pawn"><PawnDetails /></ProtectedRoute>} />
        <Route path="/accounting" element={<ProtectedRoute module="accounting"><Accounting /></ProtectedRoute>} />
        <Route path="/expenses" element={<ProtectedRoute module="expenses"><Expenses /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute module="reports"><Reports /></ProtectedRoute>} />
        <Route path="/employees" element={<ProtectedRoute module="employees"><Employees /></ProtectedRoute>} />
        <Route path="/employees/new" element={<ProtectedRoute permission="employees:create"><EmployeeForm /></ProtectedRoute>} />
        <Route path="/employees/:id" element={<ProtectedRoute module="employees"><EmployeeDetails /></ProtectedRoute>} />
        <Route path="/employees/:id/edit" element={<ProtectedRoute permission="employees:edit"><EmployeeForm /></ProtectedRoute>} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/inventory" element={<ProtectedRoute module="inventory"><Inventory /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute module="settings"><Settings /></ProtectedRoute>} />
        {navigation.slice(1).filter(({ key }) => !['settings', 'categories', 'goldRate', 'products', 'products2', 'inventory', 'sales', 'suppliers', 'purchases', 'customers', 'pawn', 'pawn2', 'accounting', 'expenses', 'reports', 'employees'].includes(key)).map(({ key, path, module }) => (
          <Route key={key} path={path} element={<ProtectedRoute module={module}><ModulePlaceholder titleKey={key} /></ProtectedRoute>} />
        ))}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}