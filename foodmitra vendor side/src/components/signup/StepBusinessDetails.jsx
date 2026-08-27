import React from "react";
import { Store, Hash, FileText, MapPin } from "lucide-react";
const inputClass = "w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl pl-11 pr-4 py-3 text-sm placeholder-neutral-600 focus:outline-none transition-colors";
const plainInputClass = "w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-sm placeholder-neutral-600 focus:outline-none transition-colors";
const selectClass = "w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-sm text-neutral-200 focus:outline-none transition-colors appearance-none";
const BUSINESS_TYPES = ["Restaurant", "Cafe", "Cloud Kitchen", "Home Kitchen", "Bakery", "Food Truck", "Sweet Shop"];
const STATES = ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Telangana", "Gujarat", "West Bengal", "Uttar Pradesh", "Rajasthan", "Punjab"];
export default function StepBusinessDetails({
  register,
  errors
}) {
  return <div id="step-business-details" className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          Business Name
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <Store className="w-4 h-4" />
          </span>
          <input type="text" {...register("businessName")} placeholder="Delhi Darbar Fine Dine" className={inputClass} />
        </div>
        {errors.businessName && <p className="mt-1.5 text-xs text-red-400">{errors.businessName.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
            Business Type
          </label>
          <select {...register("businessType")} defaultValue="" className={selectClass}>
            <option value="" disabled>
              Select type
            </option>
            {BUSINESS_TYPES.map(t => <option key={t} value={t}>
                {t}
              </option>)}
          </select>
          {errors.businessType && <p className="mt-1.5 text-xs text-red-400">{errors.businessType.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
            GST Number <span className="text-emerald-400">(Optional)</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
              <Hash className="w-4 h-4" />
            </span>
            <input type="text" {...register("gstNumber")} placeholder="27ABCDE1234F1Z5" style={{
            textTransform: "uppercase"
          }} className={inputClass} />
          </div>
          <p className="mt-1.5 text-[11px] text-neutral-500">You can leave this empty if your business does not have a GST number.</p>
          {errors.gstNumber && <p className="mt-1.5 text-xs text-red-400">{errors.gstNumber.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          FSSAI License Number
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">
            <FileText className="w-4 h-4" />
          </span>
          <input type="text" {...register("fssaiNumber")} placeholder="12345678901234" className={inputClass} />
        </div>
        {errors.fssaiNumber && <p className="mt-1.5 text-xs text-red-400">{errors.fssaiNumber.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
          Business Address
        </label>
        <div className="relative">
          <span className="absolute top-3 left-0 flex items-center pl-4 text-neutral-500">
            <MapPin className="w-4 h-4" />
          </span>
          <textarea {...register("address")} placeholder="123, Hazari Pahad, Chintaman Nagar" rows={2} className={`${inputClass} resize-none pt-3`} />
        </div>
        {errors.address && <p className="mt-1.5 text-xs text-red-400">{errors.address.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">City</label>
          <input type="text" {...register("city")} placeholder="Nagpur" className={plainInputClass} />
          {errors.city && <p className="mt-1.5 text-xs text-red-400">{errors.city.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">State</label>
          <select {...register("state")} defaultValue="" className={selectClass}>
            <option value="" disabled>
              Select
            </option>
            {STATES.map(s => <option key={s} value={s}>
                {s}
              </option>)}
          </select>
          {errors.state && <p className="mt-1.5 text-xs text-red-400">{errors.state.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
            Pincode
          </label>
          <input type="text" {...register("pincode")} placeholder="440024" className={plainInputClass} />
          {errors.pincode && <p className="mt-1.5 text-xs text-red-400">{errors.pincode.message}</p>}
        </div>
      </div>
    </div>;
}