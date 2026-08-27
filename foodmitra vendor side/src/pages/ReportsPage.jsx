import React from "react";
import ReportsView from "../components/ReportsView";
import { useAuth } from "../contexts/AuthContext";
export default function ReportsPage() {
  const {
    vendor
  } = useAuth();
  return <ReportsView restaurantId={vendor.restaurantId} />;
}