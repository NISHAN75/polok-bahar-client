import { api } from './api.js';
import { changeImage } from './image.service.js';
export const listCategories = async (params) => (await api.get('/categories', { params })).data;
export const saveCategory = async ({ id, file, removeImage, ...values }) => {
  const { data } = await (id ? api.patch(`/categories/${id}`, values) : api.post('/categories', values));
  if (!file && !removeImage) return;
  try { await changeImage(`/categories/${data.data._id}/image`, file); } catch (error) {
    // The category itself is saved; only the picture failed.
    throw Object.assign(error, { imageFailed: true });
  }
};
export const setCategoryStatus = ({ id, isActive }) => api.patch(`/categories/${id}/status`, { isActive });
export const deleteCategory = ({ id }) => api.delete(`/categories/${id}`);