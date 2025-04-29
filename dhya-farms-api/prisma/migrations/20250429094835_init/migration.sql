/*
  Warnings:

  - Added the required column `farmId` to the `Support` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pondId` to the `Support` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Support" DROP CONSTRAINT "Support_deviceId_fkey";

-- AlterTable
ALTER TABLE "Support" ADD COLUMN     "farmId" TEXT NOT NULL,
ADD COLUMN     "pondId" TEXT NOT NULL,
ALTER COLUMN "deviceId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("deviceId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_pondId_fkey" FOREIGN KEY ("pondId") REFERENCES "Ponds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
