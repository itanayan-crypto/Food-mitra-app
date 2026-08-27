import React from "react";
import { Pencil, User, Store, FileCheck2, Landmark, CheckCircle2 } from "lucide-react";
import { DOCUMENT_SLOTS } from "./StepDocuments";
function SummaryCard({
  icon: Icon,
  title,
  onEdit,
  children
}) {
  return <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <Icon className="w-4 h-4 text-neutral-400" />
          <span className="text-sm font-bold text-neutral-100">{title}</span>
        </div>
        <button type="button" onClick={onEdit} className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:underline">
          <Pencil className="w-3 h-3" />
          Edit
        </button>
      </div>
      <div className="text-xs text-neutral-400 space-y-1">{children}</div>
    </div>;
}
export default function StepReview({
  values,
  documents,
  onEditStep,
  register,
  errors
}) {
  const docCount = Object.values(documents).filter(Boolean).length;
  return <div id="step-review" className="space-y-3">
      <SummaryCard icon={User} title="Personal Details" onEdit={() => onEditStep(1)}>
        <p className="text-neutral-200 font-semibold">{values.fullName}</p>
        <p>
          {values.mobileNumber} · {values.email}
        </p>
      </SummaryCard>

      <SummaryCard icon={Store} title="Business Details" onEdit={() => onEditStep(2)}>
        <p className="text-neutral-200 font-semibold">
          {values.businessName} · {values.businessType}
        </p>
        <p>
          GST: {values.gstNumber ? values.gstNumber : "Not provided"} · FSSAI: {values.fssaiNumber}
        </p>
        <p>
          {values.address}, {values.city}, {values.state}, {values.pincode}
        </p>
      </SummaryCard>

      <SummaryCard icon={FileCheck2} title="Documents" onEdit={() => onEditStep(3)}>
        <p>
          {docCount} of {DOCUMENT_SLOTS.length} documents uploaded
        </p>
      </SummaryCard>

      <SummaryCard icon={Landmark} title="Bank Details" onEdit={() => onEditStep(4)}>
        <p className="text-neutral-200 font-semibold">{values.bankName}</p>
        <p>
          A/C: XXXX XXXX {values.accountNumber?.slice(-4)} · {values.ifscCode}
        </p>
        {values.upiId && <p>UPI ID: {values.upiId}</p>}
      </SummaryCard>

      <div className="pt-1">
        <label className="flex items-start gap-2 cursor-pointer select-none">
          <input type="checkbox" {...register("agreeToTerms")} className="mt-0.5 rounded border-neutral-800 bg-neutral-900 text-emerald-500 focus:ring-0 focus:ring-offset-0" />
          <span className="text-xs text-neutral-400">
            I agree to the{" "}
            <button type="button" className="text-emerald-400 hover:underline">
              Terms &amp; Conditions
            </button>{" "}
            and{" "}
            <button type="button" className="text-emerald-400 hover:underline">
              Privacy Policy
            </button>
            .
          </span>
        </label>
        {errors.agreeToTerms && <p className="mt-1.5 text-xs text-red-400">{errors.agreeToTerms.message}</p>}
      </div>
    </div>;
}