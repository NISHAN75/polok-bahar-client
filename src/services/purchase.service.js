import { api } from './api.js';

const data = (request) => request.then((r) => r.data.data);
export const listSuppliers = async (params) => (await api.get('/suppliers', { params })).data;
export const getSupplier = (id) => data(api.get(`/suppliers/${id}`));
export const saveSupplier = ({ id, ...body }) => data(id ? api.patch(`/suppliers/${id}`, body) : api.post('/suppliers', body));
export const listPurchases = async (params) => (await api.get('/purchases', { params })).data;
export const getPurchase = (id) => data(api.get(`/purchases/${id}`));
export const savePurchase = ({ id, ...body }) => data(id ? api.patch(`/purchases/${id}`, body) : api.post('/purchases', body));
export const confirmPurchase = (id) => data(api.post(`/purchases/${id}/confirm`, {}, { timeout: 30000 }));
export const cancelPurchase = ({ id, reason }) => data(api.post(`/purchases/${id}/cancel`, { reason }, { timeout: 30000 }));
