import { api } from './api.js';

const data = (request) => request.then((r) => r.data.data);
export const listCustomers = async (params) => (await api.get('/customers', { params })).data;
export const getCustomer = (id) => data(api.get(`/customers/${id}`));
export const saveCustomer = ({ id, ...body }) => data(id ? api.patch(`/customers/${id}`, body) : api.post('/customers', body));
export const customerSales = async (id, params) => (await api.get(`/customers/${id}/sales`, { params })).data;