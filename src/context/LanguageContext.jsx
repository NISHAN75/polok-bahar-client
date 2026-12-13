import { createContext, useEffect, useState } from 'react';
import en from '../locales/en/common.js';
import bn from '../locales/bn/common.js';

const dictionaries = { en, bn };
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
  const t = (key) => dictionaries[language][key] ?? en[key] ?? key;
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}
