import React from "react";
import { useNavigate } from "react-router-dom";
import DashboardView from "../components/DashboardView";
import { useAuth } from "../contexts/AuthContext";
const TAB_ROUTES = {
  dashboard: "/dashboard",
  orders: "/orders",
  products: "/products",
  categories: "/categories",
  coupons: "/coupons",
  reviews: "/reviews",
  reports: "/reports",
  payments: "/payments",
  settings: "/store-settings",
  profile: "/profile-settings"
};
export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    vendor
  } = useAuth();
  return <DashboardView restaurantId={vendor.restaurantId} onNavigateToTab={tab => navigate(TAB_ROUTES[tab] || "/dashboard")} />;
}