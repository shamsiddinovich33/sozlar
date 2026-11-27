-- AlterTable
ALTER TABLE "Set" ADD COLUMN     "discoverable" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Set_visibility_discoverable_createdAt_idx" ON "Set"("visibility", "discoverable", "createdAt");
