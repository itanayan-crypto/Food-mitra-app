import React from "react";
import { useAdminVendors } from "../../api/hooks";
import { Card, LoadingState, ErrorState } from "../../components/Common";
import VendorTable from "../../components/VendorTable";

export default function RejectedVendorsPage() {
  const { data, isLoading, isError } = useAdminVendors({ status: "REJECTED" });
  const vendors = data?.items || data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Rejected Vendors</h1>
        <p className="text-slate-400">Applications that didn't pass KYC verification</p>
      </div>
      <Card>{isLoading ? <LoadingState label="Loading vendors..." /> : isError ? <ErrorState /> : <VendorTable vendors={vendors} />}</Card>
    </div>
  );
}
