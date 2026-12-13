import axios from 'axios';

const config = { baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1', timeout: 10000, withCredentials: true };
export const api = axios.create(config);
const plain = axios.create(config);

// The access token lives in memory only, never in localStorage.
let accessToken = null;
let pending = null;
let onExpired = () => {};
export const setAccessToken = (token) => { accessToken = token; };
export const setExpiredHandler = (handler) => { onExpired = handler; };

// One refresh at a time, also across tabs, because each refresh token works once.
export function refreshSession() {
  const run = async () => {
    const { data } = await plain.post('/auth/refresh');
    accessToken = data.accessToken;
    return data;
  };
  pending ??= (navigator.locks ? navigator.locks.request('pb-refresh', run) : run()).finally(() => { pending = null; });
  return pending;
}

api.interceptors.request.use((request) => {
  if (accessToken) request.headers.Authorization = `Bearer ${accessToken}`;
  return request;
});

api.interceptors.response.use(undefined, async (error) => {
  const request = error.config;
  if (error.response?.status !== 401 || request._retried || request.url.startsWith('/auth/login')) throw error;
  request._retried = true;
  try { await refreshSession(); } catch (refreshError) {
    if (refreshError.response?.status === 401) onExpired();
    throw error;
  }
  return api(request);
});