/*
  Warnings:

  - Added the required column `formRequestHdrId` to the `VjetSetupHdr` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "VjetSetupHdr" ADD COLUMN     "formRequestHdrId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "VjetSetupHdr" ADD CONSTRAINT "VjetSetupHdr_formRequestHdrId_fkey" FOREIGN KEY ("formRequestHdrId") REFERENCES "FormRequestHdr"("id") ON DELETE CASCADE ON UPDATE CASCADE;
