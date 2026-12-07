/*
  Warnings:

  - You are about to drop the column `annotation` on the `Word` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Word" DROP COLUMN "annotation";

-- AlterTable
ALTER TABLE "WordCloud" ADD COLUMN     "displayScale" DOUBLE PRECISION NOT NULL DEFAULT 1.0;
