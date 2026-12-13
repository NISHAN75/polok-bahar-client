import { LayoutDashboard, Gem, Tags, Boxes, TrendingUp, ShoppingCart, PackagePlus, Users, Truck, HandCoins, BookOpen, Wallet, ChartColumn, UserCog, Settings } from 'lucide-react';

// Categories share the products permission.
const item = (key, path, icon) => ({ key, path, icon, module: key === 'categories' ? 'products' : key });
export const navigation = [
  item('dashboard', '/', LayoutDashboard), item('products', '/products', Gem),
  item('categories', '/categories', Tags), item('inventory', '/inventory', Boxes),
  item('goldRate', '/gold-rate', TrendingUp), item('sales', '/sales', ShoppingCart),
  item('purchases', '/purchases', PackagePlus), item('customers', '/customers', Users),
  item('suppliers', '/suppliers', Truck), item('pawn', '/pawn', HandCoins),
  item('accounting', '/accounting', BookOpen), item('expenses', '/expenses', Wallet),
  item('reports', '/reports', ChartColumn), item('employees', '/employees', UserCog),
  item('settings', '/settings', Settings),
];