import React from "react";
import { Utensils, Package, Users, Star } from "lucide-react";
import VendorFeatureTable from "../components/VendorFeatureTable";
import { tiffinProviders } from "../data/vendorFeatureData";
export default function TiffinPage() {
  return <VendorFeatureTable title="Tiffin & Homemade" subtitle="Manage your tiffin and homemade meal plans." icon={Utensils} stats={[{
    label: "Tiffin Plans",
    value: tiffinProviders.reduce((s, t) => s + t.plans, 0),
    icon: Package,
    color: "emerald"
  }, {
    label: "Subscribers",
    value: tiffinProviders.reduce((s, t) => s + t.subscribers, 0),
    icon: Users,
    color: "blue"
  }, {
    label: "Avg Rating",
    value: "4.7 ★",
    icon: Star,
    color: "amber"
  }]} columns={[{
    key: "name",
    label: "Provider / Kitchen"
  }, {
    key: "plans",
    label: "Plans",
    align: "right"
  }, {
    key: "subscribers",
    label: "Subscribers",
    align: "right"
  }, {
    key: "rating",
    label: "Rating",
    align: "right"
  }, {
    key: "status",
    label: "Status"
  }]} rows={tiffinProviders} statusKey="status" />;
}