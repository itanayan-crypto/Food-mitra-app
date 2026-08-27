import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff, AlertCircle, Clock3, XCircle, CheckCircle2 } from "lucide-react";
import { useLogin } from "../api/hooks";
import { loginSchema } from "../utils/validationSchemas";
import logo from "../assets/food_mytra_exact.svg";
function StatusBanner({
  state
}) {
  if (!state) return null;
  if (state.kind === "PENDING") {
    return <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-200 flex items-start space-x-2.5">
        <Clock3 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>Your account is under verification. Our team is reviewing your documents. Please wait for approval.</p>
          <p className="font-bold text-amber-300">Status: Pending Verification</p>
        </div>
      </div>;
  }
  if (state.kind === "REJECTED") {
    return <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-200 flex items-start space-x-2.5">
        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-red-300">Your registration has been rejected.</p>
          {state.reason && <p>Reason: {state.reason}</p>}
          <p>Please contact support or resubmit your application.</p>
        </div>
      </div>;
  }
  return <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-200 flex items-start space-x-2.5">
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-bold text-emerald-300">Your account has been approved!</p>
        <p>Login to access your dashboard. Status: Approved</p>
      </div>
    </div>;
}
export default function LoginView({
  onSuccess,
  onNavigateToSignup
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusBanner, setStatusBanner] = useState(null);
  const {
    register,
    handleSubmit,
    formState: {
      errors
    }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true
    }
  });
  const loginMutation = useLogin();
  const onSubmit = values => {
    setErrorMsg("");
    setStatusBanner(null);

    // Real backend call. Vendor verification state (set from the admin
    // panel) is expected to come back on the SAME /auth/login response:
    //  - status !== "APPROVED" -> backend returns 403 with
    //    { success: false, message, data: { status, reason } }
    //  - status === "APPROVED" -> backend returns 200 with
    //    { success: true, data: { accessToken, refreshToken, vendor } }
    // See API_CONTRACT.md ("Vendor auth + verification lifecycle") for the
    // exact shape both apps rely on.
    loginMutation.mutate({
      email: values.email,
      password: values.password
    }, {
      onSuccess: data => {
        if (data.success) {
          onSuccess(data.data.vendor);
        } else {
          setErrorMsg(data.message || "Invalid email or password");
        }
      },
      onError: err => {
        const payload = err.response?.data;
        const vendorStatus = payload?.data?.status;
        if (vendorStatus === "PENDING") {
          setStatusBanner({
            kind: "PENDING"
          });
        } else if (vendorStatus === "REJECTED") {
          setStatusBanner({
            kind: "REJECTED",
            reason: payload?.data?.reason
          });
        } else {
          setErrorMsg(payload?.message || "Invalid email or password");
        }
      }
    });
  };
  return <div id="login-container" className="min-h-screen bg-neutral-950 flex font-sans text-neutral-100">
      {/* Left split - brand banner */}
      <div id="login-banner-side" className="hidden lg:flex lg:w-5/12 bg-emerald-900/40 border-r border-emerald-800/20 p-12 flex-col justify-between relative overflow-hidden">
        {/* Background ambient light */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-emerald-600/10 blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-teal-500/10 blur-3xl"></div>

        {/* Brand Header */}
        <div id="login-logo-area" className="flex items-center space-x-3 z-10">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg overflow-hidden">
            <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">FoodMitra</span>
        </div>

        {/* Feature Pitch */}
        <div id="login-pitch-content" className="my-auto z-10 space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-extrabold text-white leading-tight">
              Manage your <br />
              <span className="text-emerald-400">restaurant</span> <br />
              smarter.
            </h1>
            <p className="text-neutral-400 text-sm max-w-sm">
              AI-powered insights, real-time orders, and hyperlocal delivery — all in one place.
            </p>
          </div>

          <div id="login-features-list" className="space-y-4 text-sm text-neutral-300">
            {[{
            emoji: "🤖",
            title: "AI Mood-Based Food Recommendations"
          }, {
            emoji: "👥",
            title: "Group Ordering System"
          }, {
            emoji: "🏡",
            title: "Homemade & Tiffin Support"
          }, {
            emoji: "🥗",
            title: "Smart Health Food Filter"
          }, {
            emoji: "🚀",
            title: "Hyperlocal Delivery Engine"
          }].map((feat, idx) => <div key={idx} className="flex items-center space-x-3 bg-neutral-900/40 p-3 rounded-xl border border-neutral-800/30">
                <span className="text-lg">{feat.emoji}</span>
                <span className="font-medium">{feat.title}</span>
              </div>)}
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-neutral-500 z-10">
          © 2026 FoodMitra Vendor Platform
        </div>
      </div>

      {/* Right split - login form */}
      <div id="login-form-side" className="w-full lg:w-7/12 flex flex-col justify-center px-6 sm:px-16 lg:px-24 py-12 relative">
        <div className="absolute top-10 right-10 lg:hidden">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <img src={logo} alt="FoodMitra logo" className="w-7 h-7 object-contain" />
            </div>
            <span className="font-bold text-white text-sm">FoodMitra</span>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-white">Vendor Login</h2>
            <p className="text-neutral-400 text-sm">
              Welcome back! Please login to your account
            </p>
          </div>

          <StatusBanner state={statusBanner} />

          {errorMsg && <div className="p-3 bg-red-900/30 border border-red-500/40 rounded-xl text-xs text-red-200 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                EMAIL ADDRESS
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input type="email" {...register("email")} placeholder="you@example.com" className="w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl pl-11 pr-4 py-3 text-sm placeholder-neutral-600 focus:outline-none transition-colors" />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  PASSWORD
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input type={showPassword ? "text" : "password"} {...register("password")} placeholder="••••••••" className="w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl pl-11 pr-11 py-3 text-sm placeholder-neutral-600 focus:outline-none transition-colors" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-4 text-neutral-500 hover:text-neutral-300">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" {...register("rememberMe")} className="rounded border-neutral-800 bg-neutral-900 text-emerald-500 focus:ring-0 focus:ring-offset-0" />
                <span className="text-neutral-400 select-none text-xs">Remember me</span>
              </label>
              <button type="button" className="text-xs text-emerald-400 hover:underline">
                Forgot password?
              </button>
            </div>

            <button type="submit" disabled={loginMutation.isPending} className="w-full bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-950/40 hover:shadow-emerald-500/10 transition-all text-sm flex items-center justify-center space-x-2">
              {loginMutation.isPending ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="text-center text-xs text-neutral-400">
            Don't have an account?{" "}
            <button onClick={onNavigateToSignup} className="text-emerald-400 font-semibold hover:underline">
              Register Now
            </button>
          </p>
        </div>
      </div>
    </div>;
}