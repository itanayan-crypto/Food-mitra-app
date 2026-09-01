import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../constants/config';

const TOKEN_KEY = '@foodmitra_partner_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach auth token to every request
apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error messages so screens can show something useful
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Something went wrong. Please try again.';
    return Promise.reject({ ...error, message });
  }
);

export const tokenStorage = {
  async get() {
    return AsyncStorage.getItem(TOKEN_KEY);
  },
  async set(token) {
    return AsyncStorage.setItem(TOKEN_KEY, token);
  },
  async clear() {
    return AsyncStorage.removeItem(TOKEN_KEY);
  },
};

export default apiClient;
