import apiClient from './client';
import { ENDPOINTS } from '../constants/config';

export async function getAvailableOrders() {
  const { data } = await apiClient.get(ENDPOINTS.availableOrders);
  return data;
}

export async function getActiveOrders() {
  const { data } = await apiClient.get(ENDPOINTS.activeOrders);
  return data;
}

export async function getOrderHistory(params = {}) {
  const { data } = await apiClient.get(ENDPOINTS.orderHistory, { params });
  return data;
}

export async function getOrderDetail(orderId) {
  const { data } = await apiClient.get(ENDPOINTS.orderDetail(orderId));
  return data;
}

export async function acceptOrder(orderId) {
  const { data } = await apiClient.post(ENDPOINTS.acceptOrder(orderId));
  return data;
}

export async function updateOrderStatus(orderId, status) {
  const { data } = await apiClient.patch(ENDPOINTS.updateOrderStatus(orderId), { status });
  return data;
}
