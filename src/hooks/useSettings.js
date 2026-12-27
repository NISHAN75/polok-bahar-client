import { useQuery } from '@tanstack/react-query';
import { getAppSettings } from '../services/settings.service.js';
import { useLanguage } from './useLanguage.js';

// Shop settings for any signed-in screen. undefined until loaded, so callers keep their normal defaults.
export const useSettings = () => useQuery({ queryKey: ['appSettings'], queryFn: getAppSettings, staleTime: 5 * 60 * 1000 }).data;

// The shop name from Settings, in the screen's language.
export const useShopName = () => {
  const { language } = useLanguage();
  const general = useSettings()?.general;
  return (language === 'bn' ? general?.shopNameBn : general?.shopNameEn) || 'Polok Bahar Jewellers';
};
