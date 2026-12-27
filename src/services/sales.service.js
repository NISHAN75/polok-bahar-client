import { api } from './api.js';

export const posItems = async (params) => (await api.get('/sales/pos/items', { params })).data;
export const getItem = async (id) => (await api.get(`/items/${id}`)).data.data;
export const createSale = async (body) => (await api.post('/sales', body, { timeout: 30000 })).data.data;
export const getSale = async (id) => (await api.get(`/sales/${id}`)).data.data;
export const cancelSale = async ({ id, reason }) => (await api.post(`/sales/${id}/cancel`, { reason }, { timeout: 30000 })).data.data;
