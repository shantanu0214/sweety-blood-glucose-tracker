import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

export const TOKEN_KEY = 'sweety_token';

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use((res) => res.data, (error) => {
  const { status, data } = error.response || {};
  // A failed login is also 401, so only react when a token was sent
  if (status === 401 && error.config.headers.Authorization && !error.config.url.startsWith('/auth/login')) {
    window.dispatchEvent(new Event('session-expired'));
  }
  const fields = data?.error?.fields;
  return Promise.reject({
    status,
    fields: fields || {},
    message: fields ? Object.values(fields).join('. ')
      : data?.error?.message || 'Cannot reach the server. Check that the API is running.',
  });
});

export const api = {
  register: (body) => http.post('/auth/register', body),
  login: (body) => http.post('/auth/login', body),
  me: () => http.get('/auth/me'),
  readings: (params) => http.get('/readings', { params }),
  addReading: (body) => http.post('/readings', body),
  updateReading: (id, body) => http.put(`/readings/${id}`, body),
  deleteReading: (id) => http.delete(`/readings/${id}`),
  daily: (date) => http.get('/reports/daily', { params: { date } }),
  monthToDate: () => http.get('/reports/month-to-date'),
  previousMonth: () => http.get('/reports/previous-month'),
};
