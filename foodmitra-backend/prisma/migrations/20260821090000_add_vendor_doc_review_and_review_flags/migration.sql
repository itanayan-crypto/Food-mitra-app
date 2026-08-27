-- Phase 9 — Vendor Verification Checklist + Customer CRM Portal

-- AlterTable: VendorDocument — per-document review status instead of one
-- blanket vendor-level approve/reject
ALTER TABLE "VendorDocument" ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "reviewNotes" TEXT,
ADD COLUMN     "reviewedBy" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3);

-- AlterTable: Review — flag state for the Customer CRM's review history
ALTER TABLE "Review" ADD COLUMN     "isFlagged" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "flagReason" TEXT,
ADD COLUMN     "flaggedBy" TEXT,
ADD COLUMN     "flaggedAt" TIMESTAMP(3);
