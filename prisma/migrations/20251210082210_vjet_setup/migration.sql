-- CreateTable
CREATE TABLE "VjetSetupHdr" (
    "id" TEXT NOT NULL,
    "fontSize" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "format" TEXT NOT NULL,
    "machineNumber" JSONB NOT NULL,
    "fillerNumber" JSONB NOT NULL,
    "buyerIDs" JSONB NOT NULL,
    "productIDs" JSONB NOT NULL,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedBy" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VjetSetupHdr_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VjetSetupDtl" (
    "id" TEXT NOT NULL,
    "vjetSetupHdrId" TEXT NOT NULL,
    "position" TEXT,
    "line" TEXT,
    "dataText" TEXT,
    "trigerField" TEXT,
    "isColon" BOOLEAN NOT NULL DEFAULT false,
    "isSlash" BOOLEAN NOT NULL DEFAULT false,
    "isSpace" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "VjetSetupDtl_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "VjetSetupDtl" ADD CONSTRAINT "VjetSetupDtl_vjetSetupHdrId_fkey" FOREIGN KEY ("vjetSetupHdrId") REFERENCES "VjetSetupHdr"("id") ON DELETE CASCADE ON UPDATE CASCADE;
