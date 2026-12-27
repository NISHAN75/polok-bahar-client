import { api } from './api.js';
export const currentGoldRates = async (metal = 'gold') => (await api.get('/gold-rates/current', { params: { metal } })).data.data;
export const goldRateHistory = async (params) => (await api.get('/gold-rates', { params })).data;
export const createGoldRate = (values) => api.post('/gold-rates', values);