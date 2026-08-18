import axios from 'axios';

export const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject Authorization header if logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token') || 'dev-token';
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});
