-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "payerCustomerId" TEXT,
ADD COLUMN     "payerName" TEXT,
ADD COLUMN     "groupOrderId" TEXT;

-- CreateTable
CREATE TABLE "GroupOrder" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "hostCustomerId" TEXT NOT NULL,
    "roomCode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "orderId" TEXT,
    "deliveryAddressId" TEXT,
    "notes" TEXT,
    "promoCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lockedAt" TIMESTAMP(3),
    "checkedOutAt" TIMESTAMP(3),

    CONSTRAINT "GroupOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GroupOrderMember" (
    "id" TEXT NOT NULL,
    "groupOrderId" TEXT NOT NULL,
    "customerId" TEXT,
    "guestName" TEXT,
    "displayName" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MEMBER',
    "memberToken" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leftAt" TIMESTAMP(3),

    CONSTRAINT "GroupOrderMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GroupOrderItem" (
    "id" TEXT NOT NULL,
    "groupOrderId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "priceAtAdd" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GroupOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Payment_groupOrderId_idx" ON "Payment"("groupOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "GroupOrder_roomCode_key" ON "GroupOrder"("roomCode");

-- CreateIndex
CREATE UNIQUE INDEX "GroupOrder_orderId_key" ON "GroupOrder"("orderId");

-- CreateIndex
CREATE INDEX "GroupOrder_restaurantId_idx" ON "GroupOrder"("restaurantId");

-- CreateIndex
CREATE INDEX "GroupOrder_hostCustomerId_idx" ON "GroupOrder"("hostCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX "GroupOrderMember_memberToken_key" ON "GroupOrderMember"("memberToken");

-- CreateIndex
CREATE INDEX "GroupOrderMember_groupOrderId_idx" ON "GroupOrderMember"("groupOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "GroupOrderMember_groupOrderId_customerId_key" ON "GroupOrderMember"("groupOrderId", "customerId");

-- CreateIndex
CREATE INDEX "GroupOrderItem_groupOrderId_idx" ON "GroupOrderItem"("groupOrderId");

-- CreateIndex
CREATE INDEX "GroupOrderItem_memberId_idx" ON "GroupOrderItem"("memberId");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_payerCustomerId_fkey" FOREIGN KEY ("payerCustomerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_groupOrderId_fkey" FOREIGN KEY ("groupOrderId") REFERENCES "GroupOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrder" ADD CONSTRAINT "GroupOrder_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrder" ADD CONSTRAINT "GroupOrder_hostCustomerId_fkey" FOREIGN KEY ("hostCustomerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrder" ADD CONSTRAINT "GroupOrder_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrderMember" ADD CONSTRAINT "GroupOrderMember_groupOrderId_fkey" FOREIGN KEY ("groupOrderId") REFERENCES "GroupOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrderMember" ADD CONSTRAINT "GroupOrderMember_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrderItem" ADD CONSTRAINT "GroupOrderItem_groupOrderId_fkey" FOREIGN KEY ("groupOrderId") REFERENCES "GroupOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrderItem" ADD CONSTRAINT "GroupOrderItem_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "GroupOrderMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GroupOrderItem" ADD CONSTRAINT "GroupOrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
