import React, { useState } from "react";
import { User, Phone, Mail, Lock, Eye, EyeOff } from "lucide-react";
const inputClass = "w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl pl-11 pr-4 py-3 text-sm placeholder-neutral-600 focus:outline-none transition-colors";
function Field({
  label,
  icon: Icon,
  error,
  children
}) {
  return <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">{label}</label>
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
          <Icon className="w-4 h-4" />
        </span>
        {children}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>;
}
export default function StepPersonalDetails({
  register,
  errors
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  return <div id="step-personal-details" className="space-y-4">
      <Field label="Full Name" icon={User} error={errors.fullName?.message}>
        <input type="text" {...register("fullName")} placeholder="Rajesh Kumar" className={inputClass} />
      </Field>

      <Field label="Mobile Number" icon={Phone} error={errors.mobileNumber?.message}>
        <input type="tel" {...register("mobileNumber")} placeholder="9876543210" className={inputClass} />
      </Field>

      <Field label="Email Address" icon={Mail} error={errors.email?.message}>
        <input type="email" {...register("email")} placeholder="vendor@foodmitra.com" className={inputClass} />
      </Field>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">Password</label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <Lock className="w-4 h-4" />
          </span>
          <input type={showPassword ? "text" : "password"} {...register("password")} placeholder="••••••••" className={`${inputClass} pr-11`} />
          <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute inset-y-0 right-0 flex items-center pr-4 text-neutral-500 hover:text-neutral-300">
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          Confirm Password
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <Lock className="w-4 h-4" />
          </span>
          <input type={showConfirm ? "text" : "password"} {...register("confirmPassword")} placeholder="••••••••" className={`${inputClass} pr-11`} />
          <button type="button" onClick={() => setShowConfirm(s => !s)} className="absolute inset-y-0 right-0 flex items-center pr-4 text-neutral-500 hover:text-neutral-300">
            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-400">{errors.confirmPassword.message}</p>}
      </div>
    </div>;
}