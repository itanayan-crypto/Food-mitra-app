import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useAdminLogin } from "../api/hooks";
import { useAuth } from "../contexts/AuthContext";
import logo from "../assets/food_mytra_exact.svg";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const loginMutation = useAdminLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await loginMutation.mutateAsync(form);
      if (res.success) {
        login(res.admin);
        toast.success("Welcome back!");
        navigate("/admin/dashboard", { replace: true });
      } else {
        toast.error(res.message || "Login failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-xs">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center shadow-sm mb-3 overflow-hidden">
            <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-lg font-bold text-slate-800">FoodMitra Admin</h1>
          <p className="text-slate-400 mt-1">Sign in to manage the platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-semibold text-slate-600 mb-1.5">Email</label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="admin@foodmitra.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400 pr-10"
              />
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white font-bold py-2.5 rounded-xl transition-all flex items-center justify-center space-x-2 disabled:opacity-60"
          >
            {loginMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Sign In</span>
          </button>
        </form>

        <p className="text-center text-slate-400 mt-6">
          Only authorized platform administrators can access this panel.
        </p>
      </div>
    </div>
  );
}
