/*
  Warnings:

  - The values [RESCHEDULE_PROPOSED] on the enum `AppointmentStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `proposedStartTime` on the `Appointment` table. All the data in the column will be lost.
  - You are about to drop the column `appointmentId` on the `Rating` table. All the data in the column will be lost.
  - You are about to drop the column `comment` on the `Rating` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[studentId,instructorId]` on the table `Rating` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `instructorId` to the `Rating` table without a default value. This is not possible if the table is not empty.
  - Added the required column `studentId` to the `Rating` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AppointmentStatus_new" AS ENUM ('PENDING', 'APPROVED', 'DECLINED', 'CANCELLED');
ALTER TABLE "public"."Appointment" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Appointment" ALTER COLUMN "status" TYPE "AppointmentStatus_new" USING ("status"::text::"AppointmentStatus_new");
ALTER TYPE "AppointmentStatus" RENAME TO "AppointmentStatus_old";
ALTER TYPE "AppointmentStatus_new" RENAME TO "AppointmentStatus";
DROP TYPE "public"."AppointmentStatus_old";
ALTER TABLE "Appointment" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- DropForeignKey
ALTER TABLE "Rating" DROP CONSTRAINT "Rating_appointmentId_fkey";

-- DropIndex
DROP INDEX "Rating_appointmentId_key";

-- AlterTable
ALTER TABLE "Appointment" DROP COLUMN "proposedStartTime";

-- AlterTable
ALTER TABLE "LecturePost" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Rating" DROP COLUMN "appointmentId",
DROP COLUMN "comment",
ADD COLUMN     "instructorId" INTEGER NOT NULL,
ADD COLUMN     "studentId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Rating_studentId_instructorId_key" ON "Rating"("studentId", "instructorId");

-- AddForeignKey
ALTER TABLE "Rating" ADD CONSTRAINT "Rating_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rating" ADD CONSTRAINT "Rating_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
