import React from "react";
import { ChefHat, CalendarCheck, Users } from "lucide-react";
import VendorFeatureTable from "../components/VendorFeatureTable";
import { cateringEvents } from "../data/vendorFeatureData";
export default function CateringPage() {
  return <VendorFeatureTable title="Catering" subtitle="Upcoming and ongoing catering bookings for events." icon={ChefHat} stats={[{
    label: "Upcoming Events",
    value: cateringEvents.length,
    icon: CalendarCheck,
    color: "emerald"
  }, {
    label: "Total Guests (pax)",
    value: cateringEvents.reduce((s, c) => s + c.pax, 0),
    icon: Users,
    color: "blue"
  }]} columns={[{
    key: "event",
    label: "Event"
  }, {
    key: "client",
    label: "Client"
  }, {
    key: "pax",
    label: "Guests",
    align: "right"
  }, {
    key: "date",
    label: "Date"
  }, {
    key: "status",
    label: "Status"
  }]} rows={cateringEvents} statusKey="status" />;
}