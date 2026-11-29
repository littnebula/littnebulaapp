-- DropForeignKey
ALTER TABLE "Comment" DROP CONSTRAINT "Comment_wordcloudId_fkey";

-- DropForeignKey
ALTER TABLE "Word" DROP CONSTRAINT "Word_wordcloudId_fkey";

-- AlterTable
ALTER TABLE "Comment" ADD COLUMN     "collectionId" INTEGER,
ALTER COLUMN "wordcloudId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "displayColorHue" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "displayColorLit" INTEGER NOT NULL DEFAULT 50,
ADD COLUMN     "displayColorSat" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN     "displayIcon" TEXT NOT NULL DEFAULT 'user';

-- AlterTable
ALTER TABLE "ViewedWC" ALTER COLUMN "viewedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "WordCloud" ADD COLUMN     "displayColorHue" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "displayColorLit" INTEGER NOT NULL DEFAULT 50,
ADD COLUMN     "displayColorSat" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN     "displayIcon" TEXT NOT NULL DEFAULT 'cloud',
ADD COLUMN     "randomseed" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Collection" (
    "id" SERIAL NOT NULL,
    "owner" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 0,
    "visibility" "VisibilityType" NOT NULL DEFAULT 'PUBLIC',
    "displayColorHue" INTEGER NOT NULL DEFAULT 0,
    "displayColorSat" INTEGER NOT NULL DEFAULT 100,
    "displayColorLit" INTEGER NOT NULL DEFAULT 50,
    "displayIcon" TEXT NOT NULL DEFAULT 'cloudy',
    "trendingWords" TEXT[],
    "editors" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DatasetWordClouds" (
    "collectionId" INTEGER NOT NULL,
    "wordcloudId" INTEGER NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DatasetWordClouds_pkey" PRIMARY KEY ("collectionId","wordcloudId")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" SERIAL NOT NULL,
    "wordcloudId" INTEGER,
    "userId" INTEGER,
    "reporterId" INTEGER NOT NULL,
    "context" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "resolution" TEXT NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ViewedWC_userId_viewedAt_idx" ON "ViewedWC"("userId", "viewedAt" DESC);

-- AddForeignKey
ALTER TABLE "Word" ADD CONSTRAINT "Word_wordcloudId_fkey" FOREIGN KEY ("wordcloudId") REFERENCES "WordCloud"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DatasetWordClouds" ADD CONSTRAINT "DatasetWordClouds_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DatasetWordClouds" ADD CONSTRAINT "DatasetWordClouds_wordcloudId_fkey" FOREIGN KEY ("wordcloudId") REFERENCES "WordCloud"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_wordcloudId_fkey" FOREIGN KEY ("wordcloudId") REFERENCES "WordCloud"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
