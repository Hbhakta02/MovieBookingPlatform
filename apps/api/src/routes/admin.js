import express from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const router = express.Router();
const prisma = new PrismaClient();

// 🔐 Admin Auth Middleware
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// 📌 GET all managed movies (ordered)
router.get("/movies", requireAdmin, async (req, res) => {
  const movies = await prisma.adminMovie.findMany({
    orderBy: { order: "asc" }
  });

  res.json(movies);
});

// ➕ Add Movie
router.post("/movies", requireAdmin, async (req, res) => {
  const { title, tmdbId, status } = req.body;

  const lastMovie = await prisma.adminMovie.findFirst({
    orderBy: { order: "desc" }
  });

  const nextOrder = lastMovie ? lastMovie.order + 1 : 1;

  const movie = await prisma.adminMovie.create({
    data: {
      title,
      tmdbId: String(tmdbId),
      status,
      order: nextOrder
    }
  });

  res.json(movie);
});

// 🖱 Full Reindex Drag & Drop (stable ordering)
router.put("/movies/reorder-dnd", requireAdmin, async (req, res) => {
  const { orderedIds } = req.body;

  if (!orderedIds || !Array.isArray(orderedIds)) {
    return res.status(400).json({ error: "Invalid order data" });
  }

  try {
    const updates = orderedIds.map((id, index) =>
      prisma.adminMovie.update({
        where: { id },
        data: { order: index + 1 }
      })
    );

    await Promise.all(updates);

    res.json({ success: true });
  } catch (err) {
    console.error("Reorder error:", err);
    res.status(500).json({ error: "Failed to reorder movies" });
  }
});

// 🔄 Toggle / Update Status
router.put("/movies/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const updated = await prisma.adminMovie.update({
    where: { id },
    data: { status }
  });

  res.json(updated);
});

// 🎟 GET showtimes for a movie
router.get("/movies/:tmdbId/showtimes", requireAdmin, async (req, res) => {
  const { tmdbId } = req.params;

  const showtimes = await prisma.showTime.findMany({
    where: { tmdbId },
    orderBy: { startDate: "asc" }
  });

  res.json(showtimes);
});

// ➕ Add showtime to movie
router.post("/movies/:tmdbId/showtimes", requireAdmin, async (req, res) => {
  const { tmdbId } = req.params;
  const { startDate, endDate, time } = req.body;

  if (!startDate || !endDate || !time) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const showtime = await prisma.showTime.create({
    data: {
      tmdbId,
      startDate,
      endDate,
      time
    }
  });

  res.json(showtime);
});

// ❌ Delete showtime
router.delete("/showtimes/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;

  await prisma.showTime.delete({
    where: { id }
  });

  res.json({ success: true });
});

// ❌ Delete Movie
router.delete("/movies/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;

  await prisma.adminMovie.delete({
    where: { id }
  });

  res.json({ success: true });
});

export default router;