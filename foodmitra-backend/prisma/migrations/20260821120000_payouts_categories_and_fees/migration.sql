-- Phase 7 — Payouts & Financial Reporting
-- AlterTable: Transaction — link a payout to the batch it was processed in
ALTER TABLE "Transaction" ADD COLUMN     "payoutBatchId" TEXT;

-- CreateTable: PayoutBatch
CREATE TABLE "PayoutBatch" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "vendorCount" INTEGER NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "PayoutBatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Transaction_payoutBatchId_idx" ON "Transaction"("payoutBatchId");
CREATE INDEX "Transaction_vendorId_idx" ON "Transaction"("vendorId");

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_payoutBatchId_fkey" FOREIGN KEY ("payoutBatchId") REFERENCES "PayoutBatch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable: Order — commission snapshot at delivery time, plus the two
-- previously-hardcoded fee components
ALTER TABLE "Order" ADD COLUMN     "deliveryFee" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "serviceCharge" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "commissionRate" DOUBLE PRECISION,
ADD COLUMN     "commissionAmount" DOUBLE PRECISION,
ADD COLUMN     "vendorEarning" DOUBLE PRECISION;

-- Phase 8 — Category Governance + Dynamic Fee Configuration
-- CreateTable: GlobalCategory
CREATE TABLE "GlobalCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "cuisineType" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GlobalCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GlobalCategory_name_key" ON "GlobalCategory"("name");
CREATE UNIQUE INDEX "GlobalCategory_slug_key" ON "GlobalCategory"("slug");

-- AlterTable: Category — optional link into the platform-wide taxonomy
ALTER TABLE "Category" ADD COLUMN     "globalCategoryId" TEXT;

-- CreateIndex
CREATE INDEX "Category_globalCategoryId_idx" ON "Category"("globalCategoryId");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_globalCategoryId_fkey" FOREIGN KEY ("globalCategoryId") REFERENCES "GlobalCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable: PlatformSettings — delivery fee / service charge / GST become
-- database-backed instead of hardcoded in code
ALTER TABLE "PlatformSettings" ADD COLUMN     "deliveryFee" DOUBLE PRECISION NOT NULL DEFAULT 30,
ADD COLUMN     "serviceChargePercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "gstPercent" DOUBLE PRECISION NOT NULL DEFAULT 5;
