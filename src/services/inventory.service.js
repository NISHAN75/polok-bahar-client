import { api } from './api.js';

export const getSummary = async (metal = 'gold') => (await api.get('/inventory/summary', { params: { metal } })).data.data;
export const listMovements = async (params) => (await api.get('/inventory/movements', { params })).data;
export const listStock = async (params) => (await api.get('/items', { params })).data;
export const changeItemStatus = async ({ id, ...body }) => (await api.patch(`/items/${id}/status`, body)).data.data;