import { api } from './api.js';

export const getDashboard = (path, params) => api.get(`/dashboard/${path}`, { params, timeout: 30000 }).then((r) => r.data.data);
