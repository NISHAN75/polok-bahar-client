import { useLanguage } from '../../hooks/useLanguage.js';
export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="flex rounded-lg border border-line-strong bg-card p-0.5 text-sm">
      {[['en', 'EN'], ['bn', 'বাংলা']].map(([code, label]) => (
        <button key={code} type="button" lang={code} aria-pressed={language === code} onClick={() => setLanguage(code)}
          className={`rounded-md px-3 py-1 ${language === code ? 'bg-sidebar text-on-dark' : ''}`}>{label}</button>
      ))}
    </div>
  );
}
