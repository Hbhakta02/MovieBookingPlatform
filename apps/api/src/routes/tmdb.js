import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/trending", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.themoviedb.org/3/trending/movie/week",
      {
        params: {
          api_key: process.env.TMDB_API_KEY,
        },
      }
    );

    const movies = response.data.results.map((movie) => ({
      id: movie.id,
      title: movie.title,
      poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      backdrop: `https://image.tmdb.org/t/p/original${movie.backdrop_path}`,
      overview: movie.overview,
      release_date: movie.release_date,
    }));

    res.json(movies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch trending movies" });
  }
});

router.get("/search", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.json([]);
    }

    const response = await axios.get(
      "https://api.themoviedb.org/3/search/movie",
      {
        params: {
          api_key: process.env.TMDB_API_KEY,
          query: q,
        },
      }
    );

    const movies = response.data.results.map((movie) => ({
      id: movie.id,
      title: movie.title,
      poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      backdrop: `https://image.tmdb.org/t/p/original${movie.backdrop_path}`,
      overview: movie.overview,
      release_date: movie.release_date,
    }));

    res.json(movies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to search TMDB" });
  }
});

router.get("/movie/:id", async (req, res) => {
  try {
    console.log("TMDB KEY:", process.env.TMDB_API_KEY);
    const { id } = req.params;

    const [detailsRes, creditsRes, videosRes] = await Promise.all([
      axios.get(`https://api.themoviedb.org/3/movie/${id}`, {
        params: { api_key: process.env.TMDB_API_KEY },
      }),
      axios.get(`https://api.themoviedb.org/3/movie/${id}/credits`, {
        params: { api_key: process.env.TMDB_API_KEY },
      }),
      axios.get(`https://api.themoviedb.org/3/movie/${id}/videos`, {
        params: { api_key: process.env.TMDB_API_KEY },
      }),
    ]);

    const details = detailsRes.data;
    const credits = creditsRes.data;
    const videos = videosRes.data;

    const trailer = (videos.results || []).find(
      (v) => v.type === "Trailer" && v.site === "YouTube"
    );

    res.json({
      id: details.id,
      title: details.title,
      overview: details.overview,
      poster: details.poster_path
        ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
        : null,
      backdrop: details.backdrop_path
        ? `https://image.tmdb.org/t/p/original${details.backdrop_path}`
        : null,
      release_date: details.release_date,
      runtime: details.runtime,
      genres: (details.genres || []).map((g) => g.name),
      cast: (credits.cast || []).slice(0, 10).map((c) => ({
        id: c.id,
        name: c.name,
        character: c.character,
        profile: c.profile_path
          ? `https://image.tmdb.org/t/p/w185${c.profile_path}`
          : null,
      })),
      trailerKey: trailer ? trailer.key : null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch movie details" });
  }
});

export default router;