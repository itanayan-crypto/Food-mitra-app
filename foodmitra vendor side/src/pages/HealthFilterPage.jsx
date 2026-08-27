import React from "react";
import { HeartPulse, Salad, Flame } from "lucide-react";
import VendorFeatureTable from "../components/VendorFeatureTable";
import { healthItems } from "../data/vendorFeatureData";
export default function HealthFilterPage() {
  const avgCalories = Math.round(healthItems.reduce((s, h) => s + h.calories, 0) / healthItems.length);
  return <VendorFeatureTable title="Health Filter" subtitle="Menu items tagged for health-conscious customers (calorie & macro info)." icon={HeartPulse} stats={[{
    label: "Health-tagged Items",
    value: healthItems.length,
    icon: Salad,
    color: "emerald"
  }, {
    label: "Avg Calories",
    value: `${avgCalories} kcal`,
    icon: Flame,
    color: "amber"
  }]} columns={[{
    key: "name",
    label: "Item"
  }, {
    key: "calories",
    label: "Calories",
    align: "right"
  }, {
    key: "protein",
    label: "Protein",
    align: "right"
  }, {
    key: "badge",
    label: "Tag"
  }]} rows={healthItems} />;
}