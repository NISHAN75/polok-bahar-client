import { BookOpen, Boxes, ChartColumn, Gem, HandCoins, LayoutDashboard, PackagePlus, Settings, ShoppingCart, Tags, TrendingUp, Truck, UserCog, Users, Wallet } from 'lucide-react';

const item = (key, path, icon) => ({ key, path, icon, module: key });
export const navigation = [
  item('dashboard', '/', LayoutDashboard), item('products', '/products', Gem),
  { ...item('products2', '/products2', Gem), module: 'products' },
  item('categories', '/categories', Tags), item('inventory', '/inventory', Boxes),
  item('goldRate', '/gold-rate', TrendingUp), { ...item('sales', '/sales', ShoppingCart), permission: 'sales:create' },
  item('purchases', '/purchases', PackagePlus), item('customers', '/customers', Users),
  item('suppliers', '/suppliers', Truck), item('pawn', '/pawn', HandCoins),
  { ...item('pawn2', '/pawn2', HandCoins), module: 'pawn' },
  item('accounting', '/accounting', BookOpen), item('expenses', '/expenses', Wallet),
  item('reports', '/reports', ChartColumn), item('employees', '/employees', UserCog),
  item('settings', '/settings', Settings),
];