import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Check, X, Ban, FileText, AlertCircle } from "lucide-react";
import { useAdminVendorDetail, useUpdateVendorStatus, useSuspendVendor, useReviewVendorDocument } from "../../api/hooks";
import { Card, LoadingState, ErrorState, StatusBadge } from "../../components/Common";

const TABS = ["Personal", "Business", "Documents", "Bank"];

export default function VendorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: vendor, isLoading, isError } = useAdminVendorDetail(id);
  const updateStatus = useUpdateVendorStatus();
  const suspendVendor = useSuspendVendor();
  const [tab, setTab] = useState("Personal");
  const [remarks, setRemarks] = useState("");

  if (isLoading) return <LoadingState label="Loading vendor..." />;
  if (isError || !vendor) return <ErrorState message="Couldn't load this vendor. Check the /admin/vendors/:id endpoint." />;

  const handleDecision = async (status) => {
    try {
      await updateStatus.mutateAsync({ id, status, remarks });
      toast.success(status === "APPROVED" ? "Vendor approved" : "Vendor rejected");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const handleSuspend = async () => {
    try {
      await suspendVendor.mutateAsync({ id, reason: remarks || "Suspended by admin" });
      toast.success("Vendor suspended");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const docs = vendor.documents || [];

  return (
    <div className="space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center space-x-1.5 text-slate-500 hover:text-slate-700 font-semibold">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">{vendor.businessName}</h1>
          <p className="text-slate-400">{vendor.email} · {vendor.mobileNumber}</p>
        </div>
        <StatusBadge status={vendor.status} />
      </div>

      <Card>
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit mb-5 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
                tab === t ? "bg-white text-[#f97316] shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "Personal" && (
          <dl className="grid sm:grid-cols-2 gap-4">
            <Field label="Full Name" value={vendor.fullName} />
            <Field label="Mobile" value={vendor.mobileNumber} />
            <Field label="Email" value={vendor.email} />
            <Field label="Address" value={vendor.address} />
            <Field label="City" value={vendor.city} />
            <Field label="State" value={vendor.state} />
            <Field label="Pincode" value={vendor.pincode} />
          </dl>
        )}

        {tab === "Business" && (
          <dl className="grid sm:grid-cols-2 gap-4">
            <Field label="Business Name" value={vendor.businessName} />
            <Field label="Business Type" value={vendor.businessType} />
            <Field label="GST Number" value={vendor.gstNumber} />
            <Field label="FSSAI Number" value={vendor.fssaiNumber} />
            <Field label="Submitted On" value={vendor.submittedAt ? new Date(vendor.submittedAt).toLocaleString() : "—"} />
          </dl>
        )}

        {tab === "Documents" && (
          <div className="space-y-3">
            {docs.length === 0 && <p className="text-slate-400">No documents uploaded.</p>}
            {docs.map((doc) => (
              <DocumentReviewRow key={doc.id} vendorId={id} doc={doc} />
            ))}
          </div>
        )}

        {tab === "Bank" && (
          <dl className="grid sm:grid-cols-2 gap-4">
            <Field label="Account Holder" value={vendor.accountHolderName} />
            <Field label="Bank Name" value={vendor.bankName} />
            <Field label="Account Number" value={vendor.accountNumber} />
            <Field label="IFSC Code" value={vendor.ifscCode} />
            <Field label="UPI ID" value={vendor.upiId} />
          </dl>
        )}
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-3">Admin Action</h2>
        {!vendor.allDocumentsApproved && vendor.status === "PENDING" && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-800 mb-4">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <p>
              Every document must be individually approved in the Documents tab before this vendor can be given final approval.
            </p>
          </div>
        )}
        <textarea
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Add remarks (optional, shown to the vendor)..."
          rows={3}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700 placeholder-slate-400 mb-4"
        />
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleDecision("APPROVED")}
            disabled={updateStatus.isPending || !vendor.allDocumentsApproved}
            title={!vendor.allDocumentsApproved ? "Approve every document first" : undefined}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            <span>Approve</span>
          </button>
          <button
            onClick={() => handleDecision("REJECTED")}
            disabled={updateStatus.isPending}
            className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2.5 rounded-xl disabled:opacity-60"
          >
            <X className="w-4 h-4" />
            <span>Reject</span>
          </button>
          {vendor.status === "APPROVED" && (
            <button
              onClick={handleSuspend}
              disabled={suspendVendor.isPending}
              className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl disabled:opacity-60"
            >
              <Ban className="w-4 h-4" />
              <span>Suspend</span>
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

function DocumentReviewRow({ vendorId, doc }) {
  const reviewDoc = useReviewVendorDocument();
  const [notes, setNotes] = useState(doc.reviewNotes || "");

  const handleReview = async (status) => {
    try {
      await reviewDoc.mutateAsync({ vendorId, docId: doc.id, status, notes });
      toast.success(`${doc.type} marked ${status.toLowerCase()}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="p-3 rounded-xl border border-slate-100">
      <div className="flex items-center justify-between gap-3 mb-2">
        <a
          href={doc.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center space-x-3 min-w-0 hover:opacity-80"
        >
          <FileText className="w-5 h-5 text-[#f97316] shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-700 capitalize">{doc.type}</p>
            <p className="text-slate-400 truncate">{doc.fileName}</p>
          </div>
        </a>
        <StatusBadge status={doc.status} />
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Review notes (optional)"
          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-[#f97316] text-slate-700 placeholder-slate-400"
        />
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => handleReview("APPROVED")}
            disabled={reviewDoc.isPending || doc.status === "APPROVED"}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-40"
          >
            Approve
          </button>
          <button
            onClick={() => handleReview("REJECTED")}
            disabled={reviewDoc.isPending || doc.status === "REJECTED"}
            className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold disabled:opacity-40"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-slate-400 font-medium mb-0.5">{label}</dt>
      <dd className="text-slate-700 font-semibold">{value || "—"}</dd>
    </div>
  );
}
