import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Phase 4 / issue #4 — the admin app previously had no 401-retry/refresh
// interceptor at all (User-side and Vendor-side both already had this
// pattern; only admin-side was missing it), so once the access token
// expired every admin action just failed with 401 until a manual
// re-login. Mirrors the exact pattern already used in
// `foodmitra vendor side/src/api/axios.js`.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem("admin_refresh_token");
        if (refreshToken) {
          const res = await axios.post(`${API_URL}/admin/auth/refresh`, {
            refreshToken,
          });
          if (res.data?.success) {
            const newToken = res.data.data?.accessToken || res.data.token;
            localStorage.setItem("admin_token", newToken);
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        console.error("Admin token refresh failed. Logging out...");
      }
      // Refresh didn't work (no refresh token stored, or it's expired/
      // revoked) — clear the stale session and send the admin back to login,
      // same behavior the vendor-side interceptor already has.
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_refresh_token");
      localStorage.removeItem("admin_user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default api;