import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

// Handle errors
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  refresh: () => api.post('/auth/refresh'),
};

export const sitesAPI = {
  list: () => api.get('/sites'),
  create: (data) => api.post('/sites', data),
  get: (id) => api.get(`/sites/${id}`),
  update: (id, data) => api.put(`/sites/${id}`, data),
  delete: (id) => api.delete(`/sites/${id}`),
  preview: (id) => api.get(`/sites/${id}/preview`),
};

export const filesAPI = {
  upload: (data) => api.post('/files', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  list: (siteId) => api.get(`/files/site/${siteId}`),
  download: (fileId) => `${API_URL}/files/${fileId}/download`,
  view: (fileId) => `${API_URL}/files/${fileId}/view`,
  delete: (fileId) => api.delete(`/files/${fileId}`),
};

export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
