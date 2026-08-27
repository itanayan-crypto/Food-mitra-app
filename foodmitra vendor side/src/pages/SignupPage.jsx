import React from "react";
import { useNavigate } from "react-router-dom";
import SignupWizard from "../components/SignupWizard";
export default function SignupPage() {
  const navigate = useNavigate();
  return <SignupWizard onNavigateToLogin={() => navigate("/")} />;
}