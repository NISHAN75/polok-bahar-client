import { api } from './api.js';

export const getSummary = async () => (await api.get('/inventory/summary')).data.data;
export const listMovements = async (params) => (await api.get('/inventory/movements', { params })).data;
export const listStock = async (params) => (await api.get('/items', { params })).data;
export const changeItemStatus = async ({ id, ...body }) => (await api.patch(`/items/${id}/status`, body)).data.data;