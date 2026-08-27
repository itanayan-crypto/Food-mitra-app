import React from "react";
import { useAdminVendors } from "../../api/hooks";
import { Card, LoadingState, ErrorState } from "../../components/Common";
import VendorTable from "../../components/VendorTable";

export default function VerificationRequestsPage() {
  const { data, isLoading, isError } = useAdminVendors({ status: "PENDING" });
  const vendors = data?.items || data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Verification Requests</h1>
        <p className="text-slate-400">New vendor applications awaiting KYC review</p>
      </div>
      <Card>{isLoading ? <LoadingState label="Loading requests..." /> : isError ? <ErrorState /> : <VendorTable vendors={vendors} />}</Card>
    </div>
  );
}
