/*
  Warnings:

  - You are about to drop the column `position` on the `DatasetWordClouds` table. All the data in the column will be lost.
  - You are about to drop the column `banned` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `Stuff` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "UserPrivileges" AS ENUM ('FULL', 'NOCOMMENTS', 'NOCOLLECTIONS', 'NOCLOUDS', 'VIEWONLY', 'BANNED');

-- AlterTable
ALTER TABLE "Collection" ADD COLUMN     "bookmarks" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "DatasetWordClouds" DROP COLUMN "position";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "banned",
ADD COLUMN     "privilege" "UserPrivileges" NOT NULL DEFAULT 'FULL',
ADD COLUMN     "secretScore" INTEGER NOT NULL DEFAULT 5;

-- AlterTable
ALTER TABLE "Word" ADD COLUMN     "annotation" TEXT;

-- DropTable
DROP TABLE "Stuff";

-- DropEnum
DROP TYPE "Condition";
