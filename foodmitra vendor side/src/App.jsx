import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import OrdersPage from "./pages/OrdersPage";
import ProductsPage from "./pages/ProductsPage";
import CategoriesPage from "./pages/CategoriesPage";
import CouponsPage from "./pages/CouponsPage";
import ReviewsPage from "./pages/ReviewsPage";
import ReportsPage from "./pages/ReportsPage";
import PaymentsPage from "./pages/PaymentsPage";
import StoreSettingsPage from "./pages/StoreSettingsPage";
import ProfileSettingsPage from "./pages/ProfileSettingsPage";
import NotificationsPage from "./pages/NotificationsPage";
import AIRecommendationsPage from "./pages/AIRecommendationsPage";
import GroupOrdersPage from "./pages/GroupOrdersPage";
import TiffinPage from "./pages/TiffinPage";
import HealthFilterPage from "./pages/HealthFilterPage";
import CateringPage from "./pages/CateringPage";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import HyperlocalPage from "./pages/HyperlocalPage";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
});

/** Redirects an already-authenticated vendor away from the public auth pages. */
function PublicOnlyRoute({
  children
}) {
  const {
    isAuthenticated,
    isLoading
  } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
function AppRoutes() {
  return <Routes>
      {/* Public routes */}
      <Route path="/" element={<PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>} />
      <Route path="/signup" element={<PublicOnlyRoute>
            <SignupPage />
          </PublicOnlyRoute>} />

      {/* Protected vendor panel routes */}
      <Route element={<ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/coupons" element={<CouponsPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/store-settings" element={<StoreSettingsPage />} />
        <Route path="/profile-settings" element={<ProfileSettingsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/ai-recommendations" element={<AIRecommendationsPage />} />
        <Route path="/group-orders" element={<GroupOrdersPage />} />
        <Route path="/tiffin" element={<TiffinPage />} />
        <Route path="/health-filter" element={<HealthFilterPage />} />
        <Route path="/catering" element={<CateringPage />} />
        <Route path="/subscriptions" element={<SubscriptionsPage />} />
        <Route path="/hyperlocal" element={<HyperlocalPage />} />
      </Route>

      {/* Admin panel now lives in its own standalone app (foodmitra-admin),
          talking to the same backend, so there's a single real source of
          truth for vendor verification decisions instead of this preview. */}

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>;
}
export default function App() {
  return <QueryClientProvider client={queryClient}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-right" toastOptions={{
          duration: 3500
        }} />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>;
}