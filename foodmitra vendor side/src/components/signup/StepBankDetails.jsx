import React from "react";
import { User, Landmark, Hash, KeyRound, AtSign } from "lucide-react";
const inputClass = "w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl pl-11 pr-4 py-3 text-sm placeholder-neutral-600 focus:outline-none transition-colors";
const selectClass = "w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl pl-11 pr-4 py-3 text-sm text-neutral-200 focus:outline-none transition-colors appearance-none";
const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Bank of Baroda", "Punjab National Bank", "Kotak Mahindra Bank", "Yes Bank"];
export default function StepBankDetails({
  register,
  errors
}) {
  return <div id="step-bank-details" className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          Account Holder Name
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <User className="w-4 h-4" />
          </span>
          <input type="text" {...register("accountHolderName")} placeholder="Rajesh Kumar" className={inputClass} />
        </div>
        {errors.accountHolderName && <p className="mt-1.5 text-xs text-red-400">{errors.accountHolderName.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          Bank Name
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <Landmark className="w-4 h-4" />
          </span>
          <select {...register("bankName")} defaultValue="" className={selectClass}>
            <option value="" disabled>
              Select bank
            </option>
            {BANKS.map(b => <option key={b} value={b}>
                {b}
              </option>)}
          </select>
        </div>
        {errors.bankName && <p className="mt-1.5 text-xs text-red-400">{errors.bankName.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
            Account Number
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
              <Hash className="w-4 h-4" />
            </span>
            <input type="text" {...register("accountNumber")} placeholder="123456789012" className={inputClass} />
          </div>
          {errors.accountNumber && <p className="mt-1.5 text-xs text-red-400">{errors.accountNumber.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
            Confirm Account Number
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
              <Hash className="w-4 h-4" />
            </span>
            <input type="text" {...register("confirmAccountNumber")} placeholder="123456789012" className={inputClass} />
          </div>
          {errors.confirmAccountNumber && <p className="mt-1.5 text-xs text-red-400">{errors.confirmAccountNumber.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          IFSC Code
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <KeyRound className="w-4 h-4" />
          </span>
          <input type="text" {...register("ifscCode")} placeholder="SBIN0001234" style={{
          textTransform: "uppercase"
        }} className={inputClass} />
        </div>
        {errors.ifscCode && <p className="mt-1.5 text-xs text-red-400">{errors.ifscCode.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          UPI ID (Optional)
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <AtSign className="w-4 h-4" />
          </span>
          <input type="text" {...register("upiId")} placeholder="vendor@upi" className={inputClass} />
        </div>
        {errors.upiId && <p className="mt-1.5 text-xs text-red-400">{errors.upiId.message}</p>}
      </div>
    </div>;
}