-- AlterTable
ALTER TABLE "LecturePost" ADD COLUMN     "contactByEmail" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "AvailabilitySlot" (
    "id" SERIAL NOT NULL,
    "postId" INTEGER NOT NULL,
    "weekday" INTEGER NOT NULL,
    "startMinute" INTEGER NOT NULL,
    "endMinute" INTEGER NOT NULL,

    CONSTRAINT "AvailabilitySlot_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AvailabilitySlot" ADD CONSTRAINT "AvailabilitySlot_postId_fkey" FOREIGN KEY ("postId") REFERENCES "LecturePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
