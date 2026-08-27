import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "./axios";
// ==========================================
// AUTH & PROFILE HOOKS
// ==========================================

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async credentials => {
      const res = await api.post("/auth/login", credentials);
      return res.data;
    },
    onSuccess: data => {
      if (data.success) {
        localStorage.setItem("vendor_token", data.data.accessToken);
        localStorage.setItem("vendor_refresh_token", data.data.refreshToken);
        localStorage.setItem("vendor_user", JSON.stringify(data.data.vendor));
        queryClient.invalidateQueries({
          queryKey: ["profile"]
        });
      }
    }
  });
}
export function useSignup() {
  return useMutation({
    mutationFn: async userData => {
      const res = await api.post("/auth/signup", userData);
      return res.data;
    }
  });
}
export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const refreshToken = localStorage.getItem("vendor_refresh_token");
      await api.post("/auth/logout", {
        refreshToken
      });
      localStorage.removeItem("vendor_token");
      localStorage.removeItem("vendor_refresh_token");
      localStorage.removeItem("vendor_user");
      queryClient.clear();
    }
  });
}
export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await api.get("/profile");
      return res.data.data;
    },
    retry: false
  });
}
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async profileData => {
      const res = await api.put("/profile/update", profileData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["profile"]
      });
    }
  });
}
export function useChangePassword() {
  return useMutation({
    mutationFn: async pwData => {
      const res = await api.put("/profile/change-password", pwData);
      return res.data;
    }
  });
}
export function useActivityLogs() {
  return useQuery({
    queryKey: ["activity-logs"],
    queryFn: async () => {
      const res = await api.get("/profile/logs");
      return res.data.data;
    }
  });
}

// ==========================================
// DASHBOARD METRICS HOOKS
// ==========================================

export function useDashboardStats(restaurantId) {
  return useQuery({
    queryKey: ["dashboard-stats", restaurantId],
    queryFn: async () => {
      const res = await api.get("/dashboard/stats", {
        params: {
          restaurantId
        }
      });
      return res.data;
    },
    enabled: !!restaurantId
  });
}

// ==========================================
// ORDERS MANAGEMENT HOOKS
// ==========================================

export function useOrders(params) {
  return useQuery({
    queryKey: ["orders", params],
    queryFn: async () => {
      const res = await api.get("/orders", {
        params
      });
      return res.data.data;
    },
    enabled: !!params.restaurantId
  });
}
export function useOrderDetails(id) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const res = await api.get(`/orders/${id}`);
      return res.data.data;
    },
    enabled: !!id
  });
}
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status
    }) => {
      const res = await api.patch(`/orders/${id}/status`, {
        status
      });
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["orders"]
      });
      queryClient.invalidateQueries({
        queryKey: ["order", variables.id]
      });
      queryClient.invalidateQueries({
        queryKey: ["dashboard-stats"]
      });
    }
  });
}

// ==========================================
// PRODUCTS MANAGEMENT HOOKS
// ==========================================

export function useProducts(params) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: async () => {
      const res = await api.get("/products", {
        params
      });
      return res.data.data;
    },
    enabled: !!params.restaurantId
  });
}
export function useProductDetails(id) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const res = await api.get(`/products/${id}`);
      return res.data.data;
    },
    enabled: !!id
  });
}
export function useAddProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async productData => {
      const res = await api.post("/products/add", productData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["products"]
      });
      queryClient.invalidateQueries({
        queryKey: ["dashboard-stats"]
      });
    }
  });
}
// Bulk product import — accepts already-parsed rows (parsing itself
// happens client-side in ImportProductsModal.jsx via the xlsx package,
// since the backend accepts plain JSON, not a file upload, for this).
export function useBulkImportProducts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ restaurantId, products }) => {
      const res = await api.post("/products/bulk-import", { restaurantId, products });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    }
  });
}
export function useEditProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data
    }) => {
      const res = await api.put(`/products/${id}/edit`, data);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["products"]
      });
      queryClient.invalidateQueries({
        queryKey: ["product", variables.id]
      });
    }
  });
}
export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async id => {
      const res = await api.delete(`/products/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["products"]
      });
    }
  });
}

// ==========================================
// CATEGORIES MANAGEMENT HOOKS
// ==========================================

export function useCategories(restaurantId) {
  return useQuery({
    queryKey: ["categories", restaurantId],
    queryFn: async () => {
      const res = await api.get("/categories", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}
export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async catData => {
      const res = await api.post("/categories/create", catData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["categories"]
      });
    }
  });
}
export function useCategoryAnalytics(restaurantId) {
  return useQuery({
    queryKey: ["category-analytics", restaurantId],
    queryFn: async () => {
      const res = await api.get("/categories/analytics", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}

// ==========================================
// COUPONS MANAGEMENT HOOKS
// ==========================================

export function useCoupons(restaurantId) {
  return useQuery({
    queryKey: ["coupons", restaurantId],
    queryFn: async () => {
      const res = await api.get("/coupons", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}
export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async couponData => {
      const res = await api.post("/coupons/create", couponData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["coupons"]
      });
    }
  });
}

// ==========================================
// REVIEWS & RATINGS HOOKS
// ==========================================

export function useReviews(restaurantId) {
  return useQuery({
    queryKey: ["reviews", restaurantId],
    queryFn: async () => {
      const res = await api.get("/reviews", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}
export function useReviewSummary(restaurantId) {
  return useQuery({
    queryKey: ["review-summary", restaurantId],
    queryFn: async () => {
      const res = await api.get("/reviews/summary", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}
export function useReplyToReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      reply
    }) => {
      const res = await api.post(`/reviews/${id}/reply`, {
        reply
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reviews"]
      });
    }
  });
}

// ==========================================
// REPORTS HOOKS
// ==========================================

export function useSalesReport(restaurantId, timeframe = "monthly") {
  return useQuery({
    queryKey: ["sales-report", restaurantId, timeframe],
    queryFn: async () => {
      const res = await api.get("/reports/sales", {
        params: {
          restaurantId,
          timeframe
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}
export function useProductReport(restaurantId) {
  return useQuery({
    queryKey: ["product-report", restaurantId],
    queryFn: async () => {
      const res = await api.get("/reports/products", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}

// ==========================================
// PAYMENTS & PAYOUTS HOOKS
// ==========================================

export function usePayments(restaurantId) {
  return useQuery({
    queryKey: ["payments", restaurantId],
    queryFn: async () => {
      const res = await api.get("/payments", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}
export function useTriggerRefund() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async refundData => {
      const res = await api.post("/payments/refund", refundData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["payments"]
      });
      queryClient.invalidateQueries({
        queryKey: ["dashboard-stats"]
      });
    }
  });
}
export function usePayout(restaurantId) {
  return useQuery({
    queryKey: ["payout-settlements", restaurantId],
    queryFn: async () => {
      const res = await api.get("/payments/payout", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}

// ==========================================
// STORE SETTINGS HOOKS
// ==========================================

export function useSettings(restaurantId) {
  return useQuery({
    queryKey: ["settings", restaurantId],
    queryFn: async () => {
      const res = await api.get("/settings", {
        params: {
          restaurantId
        }
      });
      return res.data.data;
    },
    enabled: !!restaurantId
  });
}
export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      restaurantId,
      settingsData
    }) => {
      const res = await api.put("/settings/update", settingsData, {
        params: {
          restaurantId
        }
      });
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["settings", variables.restaurantId]
      });
      queryClient.invalidateQueries({
        queryKey: ["profile"]
      });
    }
  });
}

// ==========================================
// NOTIFICATIONS PANEL HOOKS
// ==========================================

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.get("/notifications");
      return res.data.data;
    }
  });
}
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.put("/notifications/read-all");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications"]
      });
    }
  });
}
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async id => {
      const res = await api.put(`/notifications/${id}/read`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications"]
      });
    }
  });
}
export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async id => {
      const res = await api.delete(`/notifications/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications"]
      });
    }
  });
}