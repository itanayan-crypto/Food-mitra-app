import apiClient from './client';
import { ENDPOINTS } from '../constants/config';

export async function getEarningsSummary() {
  const { data } = await apiClient.get(ENDPOINTS.earningsSummary);
  return data;
}

export async function getEarningsHistory(params = {}) {
  const { data } = await apiClient.get(ENDPOINTS.earningsHistory, { params });
  return data;
}

export async function getPayouts() {
  const { data } = await apiClient.get(ENDPOINTS.payouts);
  return data;
}
