import { useQuery } from '@tanstack/react-query';
import { getAppSettings } from '../services/settings.service.js';

// Shop settings for any signed-in screen. undefined until loaded, so callers keep their normal defaults.
export const useSettings = () => useQuery({ queryKey: ['appSettings'], queryFn: getAppSettings, staleTime: 5 * 60 * 1000 }).data;
