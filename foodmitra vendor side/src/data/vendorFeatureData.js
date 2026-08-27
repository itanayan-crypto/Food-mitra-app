// Mock data for vendor-side feature pages, mirroring the admin dashboard's
// mock data (admin/src/data/mockData.js) so the vendor panel shows the same
// kind of information the admin dashboard shows for a restaurant.
// In a real integration these would be replaced by API calls.

export const groupOrders = [{
  org: "TCS Office",
  items: 22,
  amount: "₹8,800",
  status: "Confirmed",
  delivery: "1:00 PM"
}, {
  org: "Infosys Canteen",
  items: 45,
  amount: "₹18,200",
  status: "Preparing",
  delivery: "12:30 PM"
}, {
  org: "Google India",
  items: 15,
  amount: "₹6,750",
  status: "In Transit",
  delivery: "12:45 PM"
}, {
  org: "HDFC Bank",
  items: 8,
  amount: "₹3,200",
  status: "Delivered",
  delivery: "11:30 AM"
}, {
  org: "Wipro Party",
  items: 60,
  amount: "₹24,000",
  status: "Confirmed",
  delivery: "7:00 PM"
}];
export const subscriptions = [{
  plan: "Daily Tiffin",
  customer: "Priya Sharma",
  since: "01 Jun",
  expires: "30 Jun",
  price: "₹2,400/mo",
  status: "Active"
}, {
  plan: "Weekly Lunch",
  customer: "Rahul Mehta",
  since: "15 May",
  expires: "14 Jun",
  price: "₹800/wk",
  status: "Expiring"
}, {
  plan: "Monthly Thali",
  customer: "Anjali Verma",
  since: "01 Apr",
  expires: "30 Jun",
  price: "₹3,000/mo",
  status: "Active"
}, {
  plan: "Diet Plan",
  customer: "Kiran Patel",
  since: "10 Jun",
  expires: "09 Jul",
  price: "₹2,800/mo",
  status: "Active"
}, {
  plan: "Corporate Lunch",
  customer: "Suresh Corp",
  since: "01 Mar",
  expires: "28 Feb",
  price: "₹12,000/mo",
  status: "Expired"
}];
export const tiffinProviders = [{
  name: "Amma's Kitchen",
  plans: 12,
  subscribers: 86,
  rating: 4.7,
  status: "Active"
}, {
  name: "Healthy Bites",
  plans: 8,
  subscribers: 54,
  rating: 4.5,
  status: "Active"
}, {
  name: "Ghar Ka Khana",
  plans: 15,
  subscribers: 120,
  rating: 4.8,
  status: "Active"
}];
export const healthItems = [{
  name: "Quinoa Salad Bowl",
  calories: 320,
  protein: "18g",
  badge: "Low Cal"
}, {
  name: "Millet Thali",
  calories: 450,
  protein: "22g",
  badge: "Balanced"
}, {
  name: "Grilled Chicken & Greens",
  calories: 380,
  protein: "34g",
  badge: "High Protein"
}, {
  name: "Sprouts & Paneer Bowl",
  calories: 290,
  protein: "20g",
  badge: "Low Cal"
}];
export const cateringEvents = [{
  event: "Wedding Reception",
  client: "Sharma Family",
  pax: 250,
  date: "22 Jun 2026",
  status: "Confirmed"
}, {
  event: "Corporate Seminar",
  client: "TCS",
  pax: 120,
  date: "25 Jun 2026",
  status: "In Progress"
}, {
  event: "Birthday Party",
  client: "Verma Residence",
  pax: 40,
  date: "28 Jun 2026",
  status: "Confirmed"
}];
export const hyperlocalZones = [{
  zone: "Zone A (2km)",
  orders: 128,
  riders: 6,
  avgTime: "18 min"
}, {
  zone: "Zone B (5km)",
  orders: 84,
  riders: 4,
  avgTime: "27 min"
}, {
  zone: "Zone C (10km)",
  orders: 22,
  riders: 2,
  avgTime: "41 min"
}];
export const aiRecommendations = [{
  title: "Bundle Veg Biryani with Raita",
  detail: "Customers who order Veg Biryani add Raita 62% of the time. Bundling could lift average order value by ~₹35.",
  impact: "+₹35 AOV"
}, {
  title: "Restock Greek Salad",
  detail: "Greek Salad is trending with a 24% order growth this week but stock is low. Restock to avoid missed sales.",
  impact: "Low Stock Risk"
}, {
  title: "Run a weekend BOGO on Desserts",
  detail: "Dessert orders dip 18% on weekends. A limited BOGO offer historically recovers most of that gap.",
  impact: "+18% Weekend Orders"
}, {
  title: "Promote Tiffin plans to repeat customers",
  detail: "142 customers have ordered 5+ times this month but have no active subscription — a good upsell audience.",
  impact: "142 Leads"
}];
export const vendorNotifications = [{
  icon: "📦",
  title: "New order received",
  desc: "#ORD-8821 from Priya Sharma",
  time: "2m ago",
  unread: true
}, {
  icon: "⭐",
  title: "New review",
  desc: "Aditya Kumar rated you 5 Stars",
  time: "1h ago",
  unread: true
}, {
  icon: "💰",
  title: "Payout settled",
  desc: "₹42,800 credited to your account",
  time: "3h ago",
  unread: false
}, {
  icon: "🏷️",
  title: "Coupon expiring soon",
  desc: "HEALTH30 expires in 2 days",
  time: "6h ago",
  unread: false
}, {
  icon: "📉",
  title: "Low stock alert",
  desc: "Greek Salad stock is running low",
  time: "1d ago",
  unread: false
}];

// status -> badge classes (Tailwind), mirrors statusColorMap from the admin dashboard
export const statusBadgeClasses = {
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Confirmed: "bg-blue-50 text-blue-700 border-blue-100",
  "In Transit": "bg-blue-50 text-blue-700 border-blue-100",
  Preparing: "bg-amber-50 text-amber-700 border-amber-100",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-100",
  Active: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Expiring: "bg-amber-50 text-amber-700 border-amber-100",
  Expired: "bg-red-50 text-red-700 border-red-100",
  Cancelled: "bg-red-50 text-red-700 border-red-100"
};
export function badgeClassFor(status) {
  return statusBadgeClasses[status] || "bg-slate-50 text-slate-600 border-slate-100";
}