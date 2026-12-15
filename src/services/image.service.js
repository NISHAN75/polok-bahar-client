import { api } from './api.js';
export const changeImage = (path, file) => {
  if (!file) return api.delete(path);
  const body = new FormData();
  body.append('image', file);
  return api.put(path, body, { timeout: 60000 });
};