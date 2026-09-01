import apiClient from './client';
import { ENDPOINTS } from '../constants/config';

export async function updateAvailability(isOnline) {
  const { data } = await apiClient.patch(ENDPOINTS.updateAvailability, { isOnline });
  return data;
}

export async function updateLocation(latitude, longitude) {
  const { data } = await apiClient.post(ENDPOINTS.updateLocation, { latitude, longitude });
  return data;
}
