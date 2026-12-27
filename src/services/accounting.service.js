import { api } from './api.js';

const data = (request) => request.then((r) => r.data.data);
export const getReport = (params) => data(api.get('/accounting/report', { params }));
export const listEntries = (params) => data(api.get('/accounting/entries', { params }));
export const createEntry = (body) => data(api.post('/accounting/entries', body));
export const cancelEntry = ({ id, reason }) => data(api.post(`/accounting/entries/${id}/cancel`, { reason }));
