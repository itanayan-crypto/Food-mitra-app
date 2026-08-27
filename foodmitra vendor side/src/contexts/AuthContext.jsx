import React, { createContext, useContext, useEffect, useState } from "react";
const AuthContext = createContext(undefined);
export function AuthProvider({
  children
}) {
  const [vendor, setVendor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("vendor_token");
    const storedUser = localStorage.getItem("vendor_user");
    if (token && storedUser) {
      try {
        setVendor(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("vendor_token");
        localStorage.removeItem("vendor_refresh_token");
        localStorage.removeItem("vendor_user");
      }
    }
    setIsLoading(false);
  }, []);
  const login = vendorUser => {
    // Tokens are already written to localStorage by the useLogin mutation;
    // this just syncs the in-memory auth state so the app re-renders.
    localStorage.setItem("vendor_user", JSON.stringify(vendorUser));
    setVendor(vendorUser);
  };
  const logout = () => {
    localStorage.removeItem("vendor_token");
    localStorage.removeItem("vendor_refresh_token");
    localStorage.removeItem("vendor_user");
    setVendor(null);
  };
  return <AuthContext.Provider value={{
    vendor,
    isAuthenticated: !!vendor,
    isLoading,
    login,
    logout
  }}>
      {children}
    </AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}