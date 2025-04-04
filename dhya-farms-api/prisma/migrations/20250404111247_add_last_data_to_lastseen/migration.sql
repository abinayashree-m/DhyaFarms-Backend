/*
  Warnings:

  - Added the required column `lastData` to the `LastSeen` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "LastSeen" ADD COLUMN     "lastData" JSONB NOT NULL;
