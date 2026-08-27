import React from "react";
import CouponsView from "../components/CouponsView";
import { useAuth } from "../contexts/AuthContext";
export default function CouponsPage() {
  const {
    vendor
  } = useAuth();
  return <CouponsView restaurantId={vendor.restaurantId} />;
}