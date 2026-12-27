import { createContext, useEffect, useState } from 'react';
import bnAccounting from '../locales/bn/accounting.js';
import bnCategories from '../locales/bn/categories.js';
import bn from '../locales/bn/common.js';
import bnCustomers from '../locales/bn/customers.js';
import bnDashboard from '../locales/bn/dashboard.js';
import bnEmployees from '../locales/bn/employees.js';
import bnGoldRates from '../locales/bn/goldRates.js';
import bnInventory from '../locales/bn/inventory.js';
import bnMetal from '../locales/bn/metal.js';
import bnPawn from '../locales/bn/pawn.js';
import bnProducts from '../locales/bn/products.js';
import bnPurchases from '../locales/bn/purchases.js';
import bnReports from '../locales/bn/reports.js';
import bnSales from '../locales/bn/sales.js';
import bnSalesReports from '../locales/bn/salesReports.js';
import bnSettings from '../locales/bn/settings.js';
import enAccounting from '../locales/en/accounting.js';
import enCategories from '../locales/en/categories.js';
import en from '../locales/en/common.js';
import enCustomers from '../locales/en/customers.js';
import enDashboard from '../locales/en/dashboard.js';
import enEmployees from '../locales/en/employees.js';
import enGoldRates from '../locales/en/goldRates.js';
import enInventory from '../locales/en/inventory.js';
import enMetal from '../locales/en/metal.js';
import enPawn from '../locales/en/pawn.js';
import enProducts from '../locales/en/products.js';
import enPurchases from '../locales/en/purchases.js';
import enReports from '../locales/en/reports.js';
import enSales from '../locales/en/sales.js';
import enSalesReports from '../locales/en/salesReports.js';
import enSettings from '../locales/en/settings.js';

const dictionaries = { en: { ...en, ...enCategories, ...enGoldRates, ...enProducts, ...enInventory, ...enSales, ...enPurchases, ...enCustomers, ...enPawn, ...enReports, ...enSalesReports, ...enAccounting, ...enEmployees, ...enSettings, ...enDashboard, ...enMetal }, bn: { ...bn, ...bnCategories, ...bnGoldRates, ...bnProducts, ...bnInventory, ...bnSales, ...bnPurchases, ...bnCustomers, ...bnPawn, ...bnReports, ...bnSalesReports, ...bnAccounting, ...bnEmployees, ...bnSettings, ...bnDashboard, ...bnMetal } };
export const LanguageContext = createContext(null);

// Only a language the person picked is remembered. An older saved "bn" counts as a pick ("en" was saved automatically).
const readChoice = () => {
  try { return localStorage.getItem('langChoice') ?? (localStorage.getItem('lang') === 'bn' ? 'bn' : null); } catch { return null; }
};

export function LanguageProvider({ children }) {
  const [choice, setChoice] = useState(readChoice);
  const [shopDefault, setShopDefault] = useState('en');
  const language = (choice ?? shopDefault) === 'bn' ? 'bn' : 'en';
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const setLanguage = (next) => {
    setChoice(next);
    try { localStorage.setItem('langChoice', next); } catch { /* storage blocked */ }
  };
  // Drops this browser's own pick so the newly saved shop default takes effect.
  const followShopDefault = (next) => {
    setShopDefault(next);
    setChoice(null);
    try { localStorage.removeItem('langChoice'); localStorage.removeItem('lang'); } catch { /* storage blocked */ }
  };
  const t = (key) => dictionaries[language][key] ?? dictionaries.en[key] ?? key;
  return <LanguageContext.Provider value={{ language, setLanguage, setShopDefault, followShopDefault, t }}>{children}</LanguageContext.Provider>;
}