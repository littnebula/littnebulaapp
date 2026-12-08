-- CreateTable
CREATE TABLE "CloudAnalytics" (
    "id" SERIAL NOT NULL,
    "wordcloudId" INTEGER NOT NULL,
    "totalwordcount" INTEGER NOT NULL DEFAULT 1,
    "uniquecount" INTEGER NOT NULL DEFAULT 1,
    "uniquepercent" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "clouduniquepercent" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "cloudtotalvalue" INTEGER NOT NULL DEFAULT 0,
    "cloudvaluepercent" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "cloudvalueavg" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "cloudvaluestd" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "cloudcharavg" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "cloudcharstd" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "wordvalueavg" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "wordvaluestd" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "wordcharavg" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "wordcharstd" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "ignoredvaluetotal" INTEGER NOT NULL DEFAULT 0,
    "ignoredvalueavg" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "ignoredvaluepercent" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "cloudslope" DOUBLE PRECISION NOT NULL DEFAULT 0.0,

    CONSTRAINT "CloudAnalytics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CloudAnalytics_wordcloudId_key" ON "CloudAnalytics"("wordcloudId");

-- AddForeignKey
ALTER TABLE "CloudAnalytics" ADD CONSTRAINT "CloudAnalytics_wordcloudId_fkey" FOREIGN KEY ("wordcloudId") REFERENCES "WordCloud"("id") ON DELETE CASCADE ON UPDATE CASCADE;
