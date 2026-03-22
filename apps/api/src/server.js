import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";
// import omdbRouter from "./routes/omdb.js";
import tmdbRoutes from "./routes/tmdb.js";
import showtimesRouter from "./routes/showtimes.js";
import ordersRouter from "./routes/orders.js";
import authRouter from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import { PrismaClient } from "@prisma/client";

const app = express();

const prisma = new PrismaClient();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "API running" });
});

// ===== PUBLIC NOW SHOWING ROUTE =====
app.use("/api/admin", adminRoutes);

app.get("/api/movies", async (req, res) => {
  try {
    const { status } = req.query;

    const movies = await prisma.adminMovie.findMany({
      where: status ? { status } : undefined,
      orderBy: { order: "asc" }
    });

    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch public movies" });
  }
});

app.listen(process.env.PORT || 4000, () => {
  console.log(`API running on http://localhost:${process.env.PORT || 4000}`);
});

// app.use("/api/omdb", omdbRouter);
app.use("/api/tmdb", tmdbRoutes);

app.use("/api/showtimes", showtimesRouter);

app.use("/api/orders", ordersRouter);

app.use("/api/auth", authRouter);