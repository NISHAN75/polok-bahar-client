import { api } from './api.js';
import { changeImage } from './image.service.js';

const data = (request) => request.then((r) => r.data.data);
export const listCustomers = async (params) => (await api.get('/customers', { params })).data;
export const getCustomer = (id) => data(api.get(`/customers/${id}`));
export const saveCustomer = async ({ id, file, ...body }) => {
  const customer = await data(id ? api.patch(`/customers/${id}`, body) : api.post('/customers', body));
  if (file) {
    try { await changeImage(`/customers/${customer._id}/photo`, file); } catch (error) {
      // The customer is saved; only the picture failed.
      throw Object.assign(error, { imageFailed: true });
    }
  }
  return customer;
};
export const customerSales = async (id, params) => (await api.get(`/customers/${id}/sales`, { params })).data;