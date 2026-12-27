import { api } from './api.js';

export const getReport = ({ type, ...params }) => api.get(`/reports/${type}`, { params }).then((r) => r.data.data);
