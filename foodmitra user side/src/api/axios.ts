import axios from 'axios';

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

declare global {
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach access token from localStorage for authenticated requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fm_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle 401 -> attempt refresh
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('fm_refresh_token');
        const refreshPayload = refreshToken ? { refreshToken } : {};
        const refreshRes = await axios.post(
          `${API_URL}/auth/refresh`,
          refreshPayload,
          { withCredentials: true },
        );
        if (refreshRes.data?.success && refreshRes.data?.data?.accessToken) {
          const newToken = refreshRes.data.data.accessToken;
          localStorage.setItem('fm_access_token', newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (e) {
        // clear tokens and stop retrying if refresh fails
        localStorage.removeItem('fm_access_token');
        localStorage.removeItem('fm_refresh_token');
        localStorage.removeItem('fm_logged_in_user');
        // No page reload here; let the app handle unauthenticated state gracefully.
      }
    }
    return Promise.reject(error);
  }
);

export default api;
