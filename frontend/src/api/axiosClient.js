import axios from 'axios';
import { API_URL } from '../config/env';

const axiosClient = axios.create({
  baseURL: API_URL,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('ancar_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('ancar_token');
      localStorage.removeItem('ancar_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosClient;