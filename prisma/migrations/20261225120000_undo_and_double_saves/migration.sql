-- AlterTable
ALTER TABLE "changes" ADD COLUMN     "formId" UUID,
ADD COLUMN     "undoesId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "changes_formId_key" ON "changes"("formId");

-- CreateIndex
CREATE UNIQUE INDEX "changes_undoesId_key" ON "changes"("undoesId");

-- AddForeignKey
ALTER TABLE "changes" ADD CONSTRAINT "changes_undoesId_fkey" FOREIGN KEY ("undoesId") REFERENCES "changes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
