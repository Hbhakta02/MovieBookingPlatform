-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "imdbID" TEXT NOT NULL,
    "showtime" TEXT NOT NULL,
    "tickets" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);
