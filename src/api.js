import axios from 'axios';

// Resolve baseURL in this order:
// 1) VITE_API_URL (build-time env)
// 2) localStorage.apiBaseUrl (runtime override via Admin)
// 3) fallback to localhost for dev
const baseURL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  (typeof window !== 'undefined' && window.localStorage && localStorage.getItem('apiBaseUrl')) ||
  apiBase;

const api = axios.create({ baseURL });

api.interceptors.request.use(cfg => {
  const t = (typeof window !== 'undefined' && window.localStorage && localStorage.getItem('token')) || null;
  if (t) cfg.headers.Authorization = 'Bearer ' + t;
  return cfg;
});

export default api;

export const apiBase = (typeof baseURL === 'string' ? baseURL.replace(/\/$/, '') : '');
