-- CreateTable
CREATE TABLE "FormRequestHdr" (
    "id" TEXT NOT NULL,
    "requestNo" TEXT NOT NULL,
    "requesterDept" TEXT NOT NULL,
    "approverDept" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "buyerIDs" JSONB NOT NULL,
    "productIDs" JSONB NOT NULL,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormRequestHdr_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormRequestDtl" (
    "id" TEXT NOT NULL,
    "formRequestHdrId" TEXT NOT NULL,
    "description" TEXT,
    "patternId" TEXT,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "FormRequestDtl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatternHeader" (
    "id" TEXT NOT NULL,
    "patternName" TEXT NOT NULL,
    "version" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatternHeader_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatternDetail" (
    "id" TEXT NOT NULL,
    "patternHeaderId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "token" TEXT NOT NULL,
    "description" TEXT,
    "ruleJSON" JSONB,

    CONSTRAINT "PatternDetail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FormRequestHdr_requestNo_key" ON "FormRequestHdr"("requestNo");

-- AddForeignKey
ALTER TABLE "FormRequestDtl" ADD CONSTRAINT "FormRequestDtl_formRequestHdrId_fkey" FOREIGN KEY ("formRequestHdrId") REFERENCES "FormRequestHdr"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormRequestDtl" ADD CONSTRAINT "FormRequestDtl_patternId_fkey" FOREIGN KEY ("patternId") REFERENCES "PatternHeader"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatternDetail" ADD CONSTRAINT "PatternDetail_patternHeaderId_fkey" FOREIGN KEY ("patternHeaderId") REFERENCES "PatternHeader"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
