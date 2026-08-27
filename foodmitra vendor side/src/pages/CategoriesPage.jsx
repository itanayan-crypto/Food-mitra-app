import React from "react";
import CategoriesView from "../components/CategoriesView";
import { useAuth } from "../contexts/AuthContext";
export default function CategoriesPage() {
  const {
    vendor
  } = useAuth();
  return <CategoriesView restaurantId={vendor.restaurantId} />;
}