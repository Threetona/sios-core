-- CreateTable
CREATE TABLE "FormSettings" (
    "id" TEXT NOT NULL,
    "requesterDept" TEXT NOT NULL,
    "settingName" TEXT NOT NULL,
    "totalApprovals" INTEGER NOT NULL,
    "allowComments" BOOLEAN NOT NULL DEFAULT true,
    "autoApprove" BOOLEAN NOT NULL DEFAULT false,
    "escalationTime" INTEGER NOT NULL,
    "minApproversPerLevel" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApprovalLevels" (
    "id" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "department" TEXT NOT NULL,
    "approvers" TEXT[],
    "required" BOOLEAN NOT NULL DEFAULT true,
    "formSettingId" TEXT NOT NULL,

    CONSTRAINT "ApprovalLevels_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ApprovalLevels" ADD CONSTRAINT "ApprovalLevels_formSettingId_fkey" FOREIGN KEY ("formSettingId") REFERENCES "FormSettings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
