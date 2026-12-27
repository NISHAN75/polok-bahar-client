import { createContext, useEffect, useState } from 'react';
import bnAccounting from '../locales/bn/accounting.js';
import bnCategories from '../locales/bn/categories.js';
import bn from '../locales/bn/common.js';
import bnCustomers from '../locales/bn/customers.js';
import bnGoldRates from '../locales/bn/goldRates.js';
import bnInventory from '../locales/bn/inventory.js';
import bnPawn from '../locales/bn/pawn.js';
import bnProducts from '../locales/bn/products.js';
import bnPurchases from '../locales/bn/purchases.js';
import bnReports from '../locales/bn/reports.js';
import bnSales from '../locales/bn/sales.js';
import bnSalesReports from '../locales/bn/salesReports.js';
import enAccounting from '../locales/en/accounting.js';
import enCategories from '../locales/en/categories.js';
import en from '../locales/en/common.js';
import enCustomers from '../locales/en/customers.js';
import enGoldRates from '../locales/en/goldRates.js';
import enInventory from '../locales/en/inventory.js';
import enPawn from '../locales/en/pawn.js';
import enProducts from '../locales/en/products.js';
import enPurchases from '../locales/en/purchases.js';
import enReports from '../locales/en/reports.js';
import enSales from '../locales/en/sales.js';
import enSalesReports from '../locales/en/salesReports.js';

const dictionaries = { en: { ...en, ...enCategories, ...enGoldRates, ...enProducts, ...enInventory, ...enSales, ...enPurchases, ...enCustomers, ...enPawn, ...enReports, ...enSalesReports, ...enAccounting }, bn: { ...bn, ...bnCategories, ...bnGoldRates, ...bnProducts, ...bnInventory, ...bnSales, ...bnPurchases, ...bnCustomers, ...bnPawn, ...bnReports, ...bnSalesReports, ...bnAccounting } };
export const LanguageContext = createContext(null);

const readSaved = () => {
  try { return localStorage.getItem('lang') === 'bn' ? 'bn' : 'en'; } catch { return 'en'; }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readSaved);
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem('lang', language); } catch { /* storage blocked */ }
  }, [language]);
  const t = (key) => dictionaries[language][key] ?? dictionaries.en[key] ?? key;
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}