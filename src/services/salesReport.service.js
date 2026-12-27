import { api } from './api.js';

export const getOverview = (params) => api.get('/sales/reports/overview', { params }).then((r) => r.data.data);
export const getSalesReport = (name, params) => api.get(`/sales/reports/${name}`, { params, timeout: 30000 }).then((r) => r.data);
