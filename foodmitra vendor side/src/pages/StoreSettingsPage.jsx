import React from "react";
import StoreSettingsView from "../components/StoreSettingsView";
import { useAuth } from "../contexts/AuthContext";
export default function StoreSettingsPage() {
  const {
    vendor
  } = useAuth();
  return <StoreSettingsView restaurantId={vendor.restaurantId} />;
}