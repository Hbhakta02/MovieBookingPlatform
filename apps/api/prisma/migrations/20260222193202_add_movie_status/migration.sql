-- CreateEnum
CREATE TYPE "MovieStatus" AS ENUM ('NOW_SHOWING', 'COMING_SOON');

-- AlterTable
ALTER TABLE "AdminMovie" ADD COLUMN     "status" "MovieStatus" NOT NULL DEFAULT 'NOW_SHOWING';
