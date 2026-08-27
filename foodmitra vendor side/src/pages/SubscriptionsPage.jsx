import React from "react";
import { Repeat, Users, AlertTriangle, XCircle } from "lucide-react";
import VendorFeatureTable from "../components/VendorFeatureTable";
import { subscriptions } from "../data/vendorFeatureData";
export default function SubscriptionsPage() {
  const active = subscriptions.filter(s => s.status === "Active").length;
  const expiring = subscriptions.filter(s => s.status === "Expiring").length;
  const expired = subscriptions.filter(s => s.status === "Expired").length;
  return <VendorFeatureTable title="Subscriptions" subtitle="Recurring meal plans and subscriptions from your customers." icon={Repeat} stats={[{
    label: "Total Subscribers",
    value: subscriptions.length,
    icon: Users,
    color: "emerald"
  }, {
    label: "Active Plans",
    value: active,
    icon: Repeat,
    color: "blue"
  }, {
    label: "Expiring Soon",
    value: expiring,
    icon: AlertTriangle,
    color: "amber"
  }, {
    label: "Expired",
    value: expired,
    icon: XCircle,
    color: "red"
  }]} columns={[{
    key: "plan",
    label: "Plan"
  }, {
    key: "customer",
    label: "Customer"
  }, {
    key: "since",
    label: "Since"
  }, {
    key: "expires",
    label: "Expires"
  }, {
    key: "price",
    label: "Price",
    align: "right"
  }, {
    key: "status",
    label: "Status"
  }]} rows={subscriptions} statusKey="status" />;
}