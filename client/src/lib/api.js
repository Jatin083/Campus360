import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({ baseURL: `${API_BASE}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('c360_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/login')) {
      localStorage.removeItem('c360_token');
      if (!['/login', '/register'].includes(window.location.pathname)) window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/** Human message from an axios error. */
export function errMsg(err) {
  if (err?.response?.data?.msg) return err.response.data.msg;
  if (!err?.response || err.response.status >= 500) return 'Campus360 could not reach the server. Try again in a moment';
  return 'Something went wrong. Try again';
}

/** Absolute URL for an uploaded image. */
export function fileUrl(path) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${API_BASE}${path}`;
}

export default api;
