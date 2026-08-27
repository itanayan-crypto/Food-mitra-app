import React from "react";
import { CheckCircle2, Clock, X } from "lucide-react";
export default function RegistrationSuccessModal({
  onClose,
  onGoToLogin
}) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-500 hover:text-neutral-300" aria-label="Close">
          <X className="w-4 h-4" />
        </button>

        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mb-5">
          <CheckCircle2 className="w-9 h-9 text-emerald-400" />
        </div>

        <h3 className="text-lg font-bold text-white mb-2">Registration Submitted Successfully!</h3>
        <p className="text-xs text-neutral-400 leading-relaxed mb-5">
          Thank you for registering with FoodMitra. Your application has been received successfully. Our team will
          verify your business details and uploaded documents.
        </p>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          Status: Pending Verification
        </div>

        <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-neutral-800/60 text-xs text-neutral-300 mb-5">
          <Clock className="w-3.5 h-3.5 text-neutral-400" />
          Estimated Verification Time
          <span className="font-bold text-white">24 – 48 Hours</span>
        </div>

        <p className="text-[11px] text-neutral-500 mb-5">
          You will receive an email once your account has been approved.
        </p>

        <button onClick={onGoToLogin} className="w-full bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-950/40 transition-all text-sm">
          Go to Login
        </button>
      </div>
    </div>;
}