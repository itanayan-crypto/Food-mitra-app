import Constants from 'expo-constants';

// Priority: .env (EXPO_PUBLIC_API_BASE_URL) -> app.json extra.apiBaseUrl -> fallback
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  Constants.expoConfig?.extra?.apiBaseUrl ||
  'http://localhost:5000/api';

// NOTE: Adjust these to match your actual FoodMitra Node/Express/Prisma routes.
// This app assumes a delivery-partner namespace like the customer/vendor apps use.
export const ENDPOINTS = {
  login: '/delivery/auth/login',
  sendOtp: '/delivery/auth/send-otp',
  verifyOtp: '/delivery/auth/verify-otp',
  me: '/delivery/profile/me',
  updateAvailability: '/delivery/profile/availability',
  availableOrders: '/delivery/orders/available',
  activeOrders: '/delivery/orders/active',
  orderHistory: '/delivery/orders/history',
  acceptOrder: (id) => `/delivery/orders/${id}/accept`,
  updateOrderStatus: (id) => `/delivery/orders/${id}/status`,
  orderDetail: (id) => `/delivery/orders/${id}`,
  earningsSummary: '/delivery/earnings/summary',
  earningsHistory: '/delivery/earnings/history',
  payouts: '/delivery/earnings/payouts',
  updateLocation: '/delivery/profile/location',
};

export default { API_BASE_URL, ENDPOINTS };
