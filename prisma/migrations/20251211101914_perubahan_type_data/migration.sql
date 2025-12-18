/*
  Warnings:

  - You are about to drop the column `buyerIDs` on the `VjetSetupHdr` table. All the data in the column will be lost.
  - You are about to drop the column `productIDs` on the `VjetSetupHdr` table. All the data in the column will be lost.
  - Changed the type of `machineNumber` on the `VjetSetupHdr` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `fillerNumber` on the `VjetSetupHdr` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "VjetSetupHdr" DROP COLUMN "buyerIDs",
DROP COLUMN "productIDs",
ALTER COLUMN "fontSize" SET DEFAULT '00',
DROP COLUMN "machineNumber",
ADD COLUMN     "machineNumber" INTEGER NOT NULL,
DROP COLUMN "fillerNumber",
ADD COLUMN     "fillerNumber" INTEGER NOT NULL;
