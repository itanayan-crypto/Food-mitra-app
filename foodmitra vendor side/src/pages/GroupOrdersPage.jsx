import React from "react";
import { Users, Package, IndianRupee, Truck } from "lucide-react";
import VendorFeatureTable from "../components/VendorFeatureTable";
import { groupOrders } from "../data/vendorFeatureData";
export default function GroupOrdersPage() {
  return <VendorFeatureTable title="Group Orders" subtitle="Bulk orders placed by offices, events, and organizations." icon={Users} stats={[{
    label: "Active Group Orders",
    value: groupOrders.length,
    icon: Package,
    color: "emerald"
  }, {
    label: "Total Items Today",
    value: groupOrders.reduce((s, g) => s + g.items, 0),
    icon: Package,
    color: "blue"
  }, {
    label: "Total Value Today",
    value: "₹61,450",
    icon: IndianRupee,
    color: "amber"
  }, {
    label: "Avg Delivery Window",
    value: "35 min",
    icon: Truck,
    color: "purple"
  }]} columns={[{
    key: "org",
    label: "Organization"
  }, {
    key: "items",
    label: "Items",
    align: "right"
  }, {
    key: "amount",
    label: "Amount",
    align: "right"
  }, {
    key: "delivery",
    label: "Delivery Time"
  }, {
    key: "status",
    label: "Status"
  }]} rows={groupOrders} statusKey="status" />;
}