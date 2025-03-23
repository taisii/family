/*
  Warnings:

  - You are about to drop the column `unitPrice` on the `CleaningRecord` table. All the data in the column will be lost.
  - Added the required column `user_id` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `itemType` to the `InvoiceItem` table without a default value. This is not possible if the table is not empty.
  - Made the column `description` on table `InvoiceItem` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "InvoiceItem" DROP CONSTRAINT "InvoiceItem_cleaning_record_id_fkey";

-- DropIndex
DROP INDEX "InvoiceItem_invoice_id_cleaning_record_id_key";

-- AlterTable
ALTER TABLE "Apartment" ADD COLUMN     "unitPrice" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "CleaningRecord" DROP COLUMN "unitPrice";

-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "billing_info_id" INTEGER,
ADD COLUMN     "user_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "InvoiceItem" ADD COLUMN     "itemType" TEXT NOT NULL,
ADD COLUMN     "standard_item_id" INTEGER,
ALTER COLUMN "cleaning_record_id" DROP NOT NULL,
ALTER COLUMN "description" SET NOT NULL;

-- CreateTable
CREATE TABLE "BillingInfo" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "billerName" TEXT NOT NULL,
    "billerAddress" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "branchName" TEXT NOT NULL,
    "accountType" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "accountHolder" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BillingInfo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StandardItem" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "defaultPrice" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StandardItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BillingInfo_user_id_idx" ON "BillingInfo"("user_id");

-- CreateIndex
CREATE INDEX "StandardItem_user_id_idx" ON "StandardItem"("user_id");

-- CreateIndex
CREATE INDEX "Invoice_user_id_idx" ON "Invoice"("user_id");

-- CreateIndex
CREATE INDEX "Invoice_billing_info_id_idx" ON "Invoice"("billing_info_id");

-- CreateIndex
CREATE INDEX "InvoiceItem_standard_item_id_idx" ON "InvoiceItem"("standard_item_id");

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_billing_info_id_fkey" FOREIGN KEY ("billing_info_id") REFERENCES "BillingInfo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceItem" ADD CONSTRAINT "InvoiceItem_cleaning_record_id_fkey" FOREIGN KEY ("cleaning_record_id") REFERENCES "CleaningRecord"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceItem" ADD CONSTRAINT "InvoiceItem_standard_item_id_fkey" FOREIGN KEY ("standard_item_id") REFERENCES "StandardItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingInfo" ADD CONSTRAINT "BillingInfo_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StandardItem" ADD CONSTRAINT "StandardItem_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
