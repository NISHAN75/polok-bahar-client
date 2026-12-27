import { api } from './api.js';

const data = (request) => request.then((r) => r.data.data);
export const getReport = (params) => data(api.get('/accounting/report', { params }));
export const listEntries = (params) => data(api.get('/accounting/entries', { params }));
export const createEntry = (body) => data(api.post('/accounting/entries', body));
export const cancelEntry = ({ id, reason }) => data(api.post(`/accounting/entries/${id}/cancel`, { reason }));

// The Expenses menu has its own addresses, with its own permission.
export const expenseApi = {
  list: ({ from, to }) => data(api.get('/expenses', { params: { from, to } })),
  create: ({ type, ...body }) => data(api.post('/expenses', body)),
  cancel: ({ id, reason }) => data(api.post(`/expenses/${id}/cancel`, { reason })),
};
export const entryApi = { list: listEntries, create: createEntry, cancel: cancelEntry };
