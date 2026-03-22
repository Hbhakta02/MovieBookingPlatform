-- CreateTable
CREATE TABLE "AdminMovie" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "tmdbId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminMovie_pkey" PRIMARY KEY ("id")
);
