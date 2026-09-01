import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { tokenStorage } from '../api/client';
import { fetchMe, loginWithPassword, verifyOtp as verifyOtpApi, sendOtp as sendOtpApi, logout as logoutApi } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [partner, setPartner] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // On app start, check if we already have a valid session
  useEffect(() => {
    (async () => {
      try {
        const token = await tokenStorage.get();
        if (token) {
          const me = await fetchMe();
          setPartner(me?.partner ?? me);
        }
      } catch (err) {
        // token invalid/expired — fall through to login screen
        await tokenStorage.clear();
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    try {
      const data = await loginWithPassword(email, password);
      setPartner(data?.partner ?? data);
      return true;
    } catch (err) {
      setAuthError(err.message);
      return false;
    }
  }, []);

  const sendOtp = useCallback(async (identifier) => {
    setAuthError(null);
    try {
      await sendOtpApi(identifier);
      return true;
    } catch (err) {
      setAuthError(err.message);
      return false;
    }
  }, []);

  const verifyOtp = useCallback(async (identifier, otp) => {
    setAuthError(null);
    try {
      const data = await verifyOtpApi(identifier, otp);
      setPartner(data?.partner ?? data);
      return true;
    } catch (err) {
      setAuthError(err.message);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutApi();
    setPartner(null);
  }, []);

  const value = {
    partner,
    setPartner,
    isLoading,
    isAuthenticated: !!partner,
    authError,
    login,
    sendOtp,
    verifyOtp,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
