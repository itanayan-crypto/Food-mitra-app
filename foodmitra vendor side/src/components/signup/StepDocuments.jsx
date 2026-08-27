import React, { useRef } from "react";
import { CreditCard, IdCard, FileBadge, ShieldCheck, ImageIcon, FileText, Upload, Check, X } from "lucide-react";
export const DOCUMENT_SLOTS = [{
  key: "aadhaar",
  label: "Aadhaar Card",
  icon: IdCard,
  accept: "image/*,.pdf",
  maxSizeMb: 5,
  hint: "JPG, PNG or PDF (Max 5MB)"
}, {
  key: "pan",
  label: "PAN Card",
  icon: CreditCard,
  accept: "image/*,.pdf",
  maxSizeMb: 5,
  hint: "JPG, PNG or PDF (Max 5MB)"
}, {
  key: "gst",
  label: "GST Certificate",
  icon: FileBadge,
  accept: "image/*,.pdf",
  maxSizeMb: 5,
  hint: "JPG, PNG or PDF (Max 5MB)"
}, {
  key: "fssai",
  label: "FSSAI License",
  icon: ShieldCheck,
  accept: "image/*,.pdf",
  maxSizeMb: 5,
  hint: "JPG, PNG or PDF (Max 5MB)"
}, {
  key: "restaurantImage",
  label: "Restaurant Image",
  icon: ImageIcon,
  accept: "image/*",
  maxSizeMb: 5,
  hint: "JPG, PNG (Max 5MB)"
}, {
  key: "menu",
  label: "Menu PDF",
  icon: FileText,
  accept: ".pdf",
  maxSizeMb: 10,
  hint: "PDF (Max 10MB)"
}];
function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
export default function StepDocuments({
  documents,
  onChange,
  errors
}) {
  const inputRefs = useRef({});
  const handleFile = (slot, fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    if (file.size > slot.maxSizeMb * 1024 * 1024) {
      onChange(slot.key, null);
      alert(`${slot.label}: file exceeds ${slot.maxSizeMb}MB limit.`);
      return;
    }
    const finalize = dataUrl => {
      onChange(slot.key, {
        fileName: file.name,
        sizeLabel: formatSize(file.size),
        mimeType: file.type,
        dataUrl,
        uploadedAt: new Date().toISOString(),
        // Raw File, kept for the real multipart upload to POST /auth/signup.
        // Not persisted anywhere — only used in-memory for the submit call.
        file
      });
    };

    // Keep a small preview for images only, to avoid bloating localStorage.
    if (file.type.startsWith("image/") && file.size < 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => finalize(reader.result);
      reader.readAsDataURL(file);
    } else {
      finalize(undefined);
    }
  };
  return <div id="step-documents" className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {DOCUMENT_SLOTS.map(slot => {
        const uploaded = documents[slot.key];
        const error = errors[slot.key];
        const Icon = slot.icon;
        return <div key={slot.key} onClick={() => inputRefs.current[slot.key]?.click()} className={`relative cursor-pointer rounded-xl border p-4 flex flex-col items-center text-center gap-2 transition-colors ${uploaded ? "border-emerald-500/60 bg-emerald-900/10" : error ? "border-red-500/50 bg-red-900/10" : "border-neutral-800 bg-neutral-900 hover:border-emerald-500/40"}`}>
              <input ref={el => {
            inputRefs.current[slot.key] = el;
          }} type="file" accept={slot.accept} className="hidden" onChange={e => handleFile(slot, e.target.files)} />

              {uploaded && <button type="button" onClick={e => {
            e.stopPropagation();
            onChange(slot.key, null);
            const el = inputRefs.current[slot.key];
            if (el) el.value = "";
          }} className="absolute top-1.5 right-1.5 p-1 rounded-full bg-neutral-800 text-neutral-400 hover:text-red-400">
                  <X className="w-3 h-3" />
                </button>}

              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${uploaded ? "bg-emerald-500/20 text-emerald-400" : "bg-neutral-800 text-neutral-400"}`}>
                {uploaded ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>

              <span className="text-xs font-semibold text-neutral-200">{slot.label}</span>

              {uploaded ? <span className="text-[10px] text-emerald-400 truncate w-full px-1">
                  {uploaded.fileName} · {uploaded.sizeLabel}
                </span> : <span className="flex items-center gap-1 text-[10px] text-neutral-500">
                  <Upload className="w-3 h-3" />
                  {slot.hint}
                </span>}
            </div>;
      })}
      </div>
      {Object.keys(errors).length > 0 && <p className="text-xs text-red-400">Please upload all required documents to continue.</p>}
    </div>;
}