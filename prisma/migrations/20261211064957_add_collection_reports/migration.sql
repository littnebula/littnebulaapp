-- AlterTable
ALTER TABLE "Report" ADD COLUMN     "collectionId" INTEGER,
ADD COLUMN     "comment" TEXT NOT NULL DEFAULT '';

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE SET NULL ON UPDATE CASCADE;
