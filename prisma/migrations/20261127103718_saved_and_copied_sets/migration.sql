-- AlterTable
ALTER TABLE "Set" ADD COLUMN     "allowCopy" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "copiedFromId" TEXT;

-- CreateTable
CREATE TABLE "SavedSet" (
    "userId" TEXT NOT NULL,
    "setId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedSet_pkey" PRIMARY KEY ("userId","setId")
);

-- CreateIndex
CREATE INDEX "SavedSet_setId_idx" ON "SavedSet"("setId");

-- CreateIndex
CREATE INDEX "Set_copiedFromId_idx" ON "Set"("copiedFromId");

-- AddForeignKey
ALTER TABLE "Set" ADD CONSTRAINT "Set_copiedFromId_fkey" FOREIGN KEY ("copiedFromId") REFERENCES "Set"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedSet" ADD CONSTRAINT "SavedSet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedSet" ADD CONSTRAINT "SavedSet_setId_fkey" FOREIGN KEY ("setId") REFERENCES "Set"("id") ON DELETE CASCADE ON UPDATE CASCADE;
