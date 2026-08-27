-- Phase 9 — Refund.orderId lets refunds be queried directly per-order
-- instead of only via a join through Payment. Safe as NOT NULL with no
-- backfill: the Refund table has no rows until Phase 6's admin refund flow
-- (this migration set) is deployed, since nothing ever wrote to it before.
ALTER TABLE "Refund" ADD COLUMN     "orderId" TEXT NOT NULL,
ADD COLUMN     "processedAt" TIMESTAMP(3),
ADD COLUMN     "adminNotes" TEXT;

-- CreateIndex
CREATE INDEX "Refund_orderId_idx" ON "Refund"("orderId");
CREATE INDEX "Refund_paymentId_idx" ON "Refund"("paymentId");

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
