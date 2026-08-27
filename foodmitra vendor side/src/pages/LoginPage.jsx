import React from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import LoginView from "../components/LoginView";
import { useAuth } from "../contexts/AuthContext";
export default function LoginPage() {
  const navigate = useNavigate();
  const {
    login
  } = useAuth();
  const handleSuccess = vendor => {
    login(vendor);
    toast.success("Welcome back!");
    navigate("/dashboard", {
      replace: true
    });
  };
  return <LoginView onSuccess={handleSuccess} onNavigateToSignup={() => navigate("/signup")} />;
}