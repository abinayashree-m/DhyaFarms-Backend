/*
  Warnings:

  - The primary key for the `Support` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `message` on the `Support` table. All the data in the column will be lost.
  - The `id` column on the `Support` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `deviceId` to the `Support` table without a default value. This is not possible if the table is not empty.
  - Added the required column `issue` to the `Support` table without a default value. This is not possible if the table is not empty.
  - Added the required column `severity` to the `Support` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Support` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Support" DROP CONSTRAINT "Support_pkey",
DROP COLUMN "message",
ADD COLUMN     "deviceId" TEXT NOT NULL,
ADD COLUMN     "issue" TEXT NOT NULL,
ADD COLUMN     "screenshotUrl" TEXT,
ADD COLUMN     "severity" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "Support_pkey" PRIMARY KEY ("id");
