import React from "react";
import { Check } from "lucide-react";
const STEP_LABELS = ["Personal", "Business", "Documents", "Bank", "Review"];
export default function Stepper({
  currentStep
}) {
  return <div id="signup-stepper" className="flex items-center w-full mb-2">
      {STEP_LABELS.map((label, idx) => {
      const stepNum = idx + 1;
      const isComplete = stepNum < currentStep;
      const isActive = stepNum === currentStep;
      return <React.Fragment key={label}>
            <div className="flex flex-col items-center shrink-0">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border-2 transition-colors ${isComplete ? "bg-emerald-500 border-emerald-500 text-white" : isActive ? "bg-emerald-500 border-emerald-500 text-white" : "bg-neutral-900 border-neutral-700 text-neutral-500"}`}>
                {isComplete ? <Check className="w-3.5 h-3.5" /> : stepNum}
              </div>
              <span className={`mt-1.5 text-[10px] font-semibold tracking-wide ${isActive || isComplete ? "text-emerald-400" : "text-neutral-500"}`}>
                {label}
              </span>
            </div>
            {stepNum !== STEP_LABELS.length && <div className={`flex-1 h-[2px] mx-1.5 mb-4 rounded-full transition-colors ${isComplete ? "bg-emerald-500" : "bg-neutral-800"}`} />}
          </React.Fragment>;
    })}
    </div>;
}