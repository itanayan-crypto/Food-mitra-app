import React from "react";
import { MapPin, Bike, Package } from "lucide-react";
import VendorFeatureTable from "../components/VendorFeatureTable";
import { hyperlocalZones } from "../data/vendorFeatureData";
export default function HyperlocalPage() {
  return <VendorFeatureTable title="Hyperlocal Delivery" subtitle="Delivery zone performance around your store." icon={MapPin} stats={[{
    label: "Delivery Zones",
    value: hyperlocalZones.length,
    icon: MapPin,
    color: "emerald"
  }, {
    label: "Riders Active",
    value: hyperlocalZones.reduce((s, z) => s + z.riders, 0),
    icon: Bike,
    color: "blue"
  }, {
    label: "Orders Today",
    value: hyperlocalZones.reduce((s, z) => s + z.orders, 0),
    icon: Package,
    color: "amber"
  }]} columns={[{
    key: "zone",
    label: "Zone"
  }, {
    key: "orders",
    label: "Orders",
    align: "right"
  }, {
    key: "riders",
    label: "Riders",
    align: "right"
  }, {
    key: "avgTime",
    label: "Avg Delivery Time",
    align: "right"
  }]} rows={hyperlocalZones} />;
}