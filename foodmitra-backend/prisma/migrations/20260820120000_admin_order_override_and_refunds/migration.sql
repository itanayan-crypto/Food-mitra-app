-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "adminOverrideReason" TEXT,
ADD COLUMN     "adminOverriddenAt" TIMESTAMP(3),
ADD COLUMN     "adminOverriddenBy" TEXT;

-- AlterTable
ALTER TABLE "Refund" ADD COLUMN     "processedBy" TEXT;
