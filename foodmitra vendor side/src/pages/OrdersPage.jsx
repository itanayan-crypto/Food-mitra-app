import React from "react";
import OrdersView from "../components/OrdersView";
import { useAuth } from "../contexts/AuthContext";
export default function OrdersPage() {
  const {
    vendor
  } = useAuth();
  return <OrdersView restaurantId={vendor.restaurantId} />;
}