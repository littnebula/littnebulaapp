-- CreateTable
CREATE TABLE "ViewedColl" (
    "userId" INTEGER NOT NULL,
    "collectionId" INTEGER NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ViewedColl_pkey" PRIMARY KEY ("userId","collectionId")
);

-- CreateTable
CREATE TABLE "BookmarkedColl" (
    "userId" INTEGER NOT NULL,
    "collectionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookmarkedColl_pkey" PRIMARY KEY ("userId","collectionId")
);

-- CreateIndex
CREATE INDEX "ViewedColl_userId_viewedAt_idx" ON "ViewedColl"("userId", "viewedAt" DESC);

-- AddForeignKey
ALTER TABLE "ViewedColl" ADD CONSTRAINT "ViewedColl_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ViewedColl" ADD CONSTRAINT "ViewedColl_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookmarkedColl" ADD CONSTRAINT "BookmarkedColl_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookmarkedColl" ADD CONSTRAINT "BookmarkedColl_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
