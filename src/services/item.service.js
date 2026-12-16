import { api } from './api.js';

// items: [{ purity?, net: { vori, ana, roti, point }, barcode? }]  (1 to 50 per request)
export const createItems = async (productId, items) => (await api.post(`/products/${productId}/items`, { items })).data.data;
export const listProductItems = async (productId, params) => (await api.get(`/products/${productId}/items`, { params })).data;
export const updateItem = async (itemId, data) => (await api.patch(`/items/${itemId}`, data)).data.data;
export const deleteItem = async (itemId) => api.delete(`/items/${itemId}`);
