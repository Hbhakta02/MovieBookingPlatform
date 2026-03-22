import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

router.get("/:movieId", async (req, res) => {
  const { movieId } = req.params;

  try {
    const showtimes = await prisma.showTime.findMany({
      where: { tmdbId: String(movieId) },
      orderBy: { time: "asc" }
    });

    res.json(showtimes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch showtimes" });
  }
});

export default router;