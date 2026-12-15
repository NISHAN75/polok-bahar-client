import { api } from './api.js';
import { changeImage } from './image.service.js';

export const listProducts = async (params) => (await api.get('/products', { params })).data;
export const getProduct = async (id) => (await api.get(`/products/${id}`)).data.data;
export const setProductStatus = ({ id, isActive }) => api.patch(`/products/${id}/status`, { isActive });
export const deleteProduct = ({ id }) => api.delete(`/products/${id}`);

// Saves the product first, then its pictures, one request per picture.
export async function saveProduct({ id, values, removeIds = [], files = [] }) {
  const { data } = await (id ? api.patch(`/products/${id}`, values) : api.post('/products', values));
  const productId = data.data._id;
  try {
    for (const imageId of removeIds) await changeImage(`/products/${productId}/images/${imageId}`);
    for (const file of files) {
      const body = new FormData();
      body.append('image', file);
      await api.post(`/products/${productId}/images`, body, { timeout: 60000 });
    }
  } catch (error) {
    // The product itself is saved; only a picture failed.
    throw Object.assign(error, { imageFailed: true, productId });
  }
  return productId;
}