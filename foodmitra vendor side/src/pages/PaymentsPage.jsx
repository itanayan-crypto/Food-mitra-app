import React from "react";
import PaymentsView from "../components/PaymentsView";
import { useAuth } from "../contexts/AuthContext";
export default function PaymentsPage() {
  const {
    vendor
  } = useAuth();
  return <PaymentsView restaurantId={vendor.restaurantId} />;
}