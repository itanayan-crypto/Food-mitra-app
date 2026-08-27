import React from "react";
import ProductsView from "../components/ProductsView";
import { useAuth } from "../contexts/AuthContext";
export default function ProductsPage() {
  const {
    vendor
  } = useAuth();
  return <ProductsView restaurantId={vendor.restaurantId} />;
}