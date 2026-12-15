import { api } from './api.js';
import { changeImage } from './image.service.js';
import { createItems } from './item.service.js';

export const listProducts = async (params) => (await api.get('/products', { params })).data;
export const getProduct = async (id) => (await api.get(`/products/${id}`)).data.data;
export const setProductStatus = ({ id, isActive }) => api.patch(`/products/${id}/status`, { isActive });
export const deleteProduct = ({ id }) => api.delete(`/products/${id}`);

// 1) saves the product, 2) saves its pieces (weights), 3) saves its pictures.
// If step 2 or 3 fails the product is already saved, so we tell the page which part failed.
export async function saveProduct({ id, values, items = [], removeIds = [], files = [] }) {
  const { data } = await (id ? api.patch(`/products/${id}`, values) : api.post('/products', values));
  const productId = data.data._id;
  let cause;
  const flags = {};
  if (items.length) {
    try { await createItems(productId, items); } catch (error) { cause = error; flags.itemsFailed = true; }
  }
  try {
    for (const imageId of removeIds) await changeImage(`/products/${productId}/images/${imageId}`);
    for (const file of files) {
      const body = new FormData();
      body.append('image', file);
      await api.post(`/products/${productId}/images`, body, { timeout: 60000 });
    }
  } catch (error) { cause ??= error; flags.imageFailed = true; }
  if (cause) throw Object.assign(cause, { ...flags, productId });
  return productId;
}
