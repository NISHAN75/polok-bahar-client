import { api } from './api.js';
export const loginRequest = async (values) => (await api.post('/auth/login', values)).data;
export const logoutRequest = () => api.post('/auth/logout');