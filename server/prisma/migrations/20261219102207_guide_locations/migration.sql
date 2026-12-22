-- CreateTable
CREATE TABLE "GuideLocation" (
    "id" SERIAL NOT NULL,
    "guideId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "GuideLocation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "GuideLocation" ADD CONSTRAINT "GuideLocation_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "StudentGuide"("id") ON DELETE CASCADE ON UPDATE CASCADE;
