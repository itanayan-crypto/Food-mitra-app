import axios from "axios";

// Base API URL — points at your standalone backend (see .env.example).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use(config => {
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// Interceptor to attach JWT token to headers automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem("vendor_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// Interceptor to handle global unauthorized/expired token errors
api.interceptors.response.use(response => response, async error => {
  const originalRequest = error.config;
  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    try {
      const refreshToken = localStorage.getItem("vendor_refresh_token");
      if (refreshToken) {
        const res = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken
        });
        if (res.data?.success) {
          const newToken = res.data.data.accessToken;
          localStorage.setItem("vendor_token", newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      }
    } catch (refreshError) {
      console.error("Token refresh failed. Logging out...");
      localStorage.removeItem("vendor_token");
      localStorage.removeItem("vendor_refresh_token");
      localStorage.removeItem("vendor_user");
      window.location.href = "/";
    }
  }
  return Promise.reject(error);
});
export default api;