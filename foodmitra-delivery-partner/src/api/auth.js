import apiClient, { tokenStorage } from './client';
import { ENDPOINTS } from '../constants/config';

export async function loginWithPassword(email, password) {
  const { data } = await apiClient.post(ENDPOINTS.login, { email, password });
  if (data?.token) await tokenStorage.set(data.token);
  return data; // { token, partner }
}

export async function sendOtp(phoneOrEmail) {
  const { data } = await apiClient.post(ENDPOINTS.sendOtp, { identifier: phoneOrEmail });
  return data;
}

export async function verifyOtp(phoneOrEmail, otp) {
  const { data } = await apiClient.post(ENDPOINTS.verifyOtp, { identifier: phoneOrEmail, otp });
  if (data?.token) await tokenStorage.set(data.token);
  return data;
}

export async function logout() {
  await tokenStorage.clear();
}

export async function fetchMe() {
  const { data } = await apiClient.get(ENDPOINTS.me);
  return data;
}
