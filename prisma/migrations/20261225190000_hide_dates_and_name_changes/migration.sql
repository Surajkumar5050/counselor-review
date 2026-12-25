-- AlterTable
ALTER TABLE "key_dates" ADD COLUMN     "removedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "changes" ADD COLUMN     "action" TEXT NOT NULL DEFAULT '';

-- Name the changes that were saved before this column existed.
UPDATE "changes" SET "action" = CASE "recordType" WHEN 'contacts' THEN 'log contact' ELSE 'mark reviewed' END;
