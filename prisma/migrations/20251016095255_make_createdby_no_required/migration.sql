-- DropForeignKey
ALTER TABLE "public"."FormRequestHdr" DROP CONSTRAINT "FormRequestHdr_createdBy_fkey";

-- AlterTable
ALTER TABLE "FormRequestHdr" ADD COLUMN     "updatedBy" TEXT;
