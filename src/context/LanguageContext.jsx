import { createContext, useEffect, useState } from 'react';
import bnCategories from '../locales/bn/categories.js';
import bn from '../locales/bn/common.js';
import bnGoldRates from '../locales/bn/goldRates.js';
import bnInventory from '../locales/bn/inventory.js';
import bnProducts from '../locales/bn/products.js';
import enCategories from '../locales/en/categories.js';
import en from '../locales/en/common.js';
import enGoldRates from '../locales/en/goldRates.js';
import enInventory from '../locales/en/inventory.js';
import enProducts from '../locales/en/products.js';

const dictionaries = { en: { ...en, ...enCategories, ...enGoldRates, ...enProducts, ...enInventory }, bn: { ...bn, ...bnCategories, ...bnGoldRates, ...bnProducts, ...bnInventory } };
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