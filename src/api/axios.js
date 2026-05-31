import axios from 'axios';

let isRedirecting = false;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url    = err.config?.url || '';

    // 👇 DEBUG — keep this for now, check browser console
    console.error('API ERROR:', url, status);

    // ✅ Only force logout if /auth/ endpoint 401s/403s
    // NOT for leaves/employees/departments failures
    const isAuthCall = url.includes('/auth/');

    if ((status === 401 || status === 403) && isAuthCall && !isRedirecting) {
      isRedirecting = true;
      localStorage.removeItem('wf_token');
      localStorage.removeItem('wf_user');
      window.location.href = '/login';
    }

    return Promise.reject(err);
  }
);

export default api;