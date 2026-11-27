-- AlterTable
ALTER TABLE "Set" ADD COLUMN     "definitionLang" TEXT NOT NULL DEFAULT 'uz',
ADD COLUMN     "termLang" TEXT NOT NULL DEFAULT 'en';

-- CreateIndex
CREATE INDEX "Set_termLang_definitionLang_idx" ON "Set"("termLang", "definitionLang");
