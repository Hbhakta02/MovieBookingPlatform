/*
  Warnings:

  - You are about to drop the column `imdbID` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `imdbID` on the `ShowTime` table. All the data in the column will be lost.
  - Added the required column `tmdbId` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `endDate` to the `ShowTime` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startDate` to the `ShowTime` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tmdbId` to the `ShowTime` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" DROP COLUMN "imdbID",
ADD COLUMN     "tmdbId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ShowTime" DROP COLUMN "imdbID",
ADD COLUMN     "endDate" TEXT NOT NULL,
ADD COLUMN     "startDate" TEXT NOT NULL,
ADD COLUMN     "tmdbId" TEXT NOT NULL;
