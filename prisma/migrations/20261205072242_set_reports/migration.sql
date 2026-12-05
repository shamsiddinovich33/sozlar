-- CreateEnum
CREATE TYPE "ReportReason" AS ENUM ('SPAM', 'INAPPROPRIATE', 'COPYRIGHT', 'WRONG_CONTENT', 'OTHER');

-- AlterTable
ALTER TABLE "Set" ADD COLUMN     "reportCount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "SetReport" (
    "id" TEXT NOT NULL,
    "setId" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "reason" "ReportReason" NOT NULL,
    "details" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "SetReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SetReport_setId_idx" ON "SetReport"("setId");

-- CreateIndex
CREATE UNIQUE INDEX "SetReport_setId_reporterId_key" ON "SetReport"("setId", "reporterId");

-- AddForeignKey
ALTER TABLE "SetReport" ADD CONSTRAINT "SetReport_setId_fkey" FOREIGN KEY ("setId") REFERENCES "Set"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SetReport" ADD CONSTRAINT "SetReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
