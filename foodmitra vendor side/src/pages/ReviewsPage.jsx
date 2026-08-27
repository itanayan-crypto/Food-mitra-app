import React from "react";
import ReviewsView from "../components/ReviewsView";
import { useAuth } from "../contexts/AuthContext";
export default function ReviewsPage() {
  const {
    vendor
  } = useAuth();
  return <ReviewsView restaurantId={vendor.restaurantId} />;
}