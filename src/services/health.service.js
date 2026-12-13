import { api } from './api.js';
// 503 still carries a health report (API up, database down).
export const getHealth = async () => (await api.get('/health', { validateStatus: (s) => s === 200 || s === 503 })).data;
