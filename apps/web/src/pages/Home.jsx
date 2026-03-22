import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  const [nowShowing, setNowShowing] = useState([]);
  const [comingSoon, setComingSoon] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [query, setQuery] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Sync query from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const qParam = params.get("q");
    if (qParam) setQuery(qParam);
  }, [location.search]);

  // 🎬 Fetch Admin Movies by Status
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const nowRes = await fetch(
          "http://localhost:4000/api/movies?status=NOW_SHOWING"
        );
        const nowData = await nowRes.json();

        const soonRes = await fetch(
          "http://localhost:4000/api/movies?status=COMING_SOON"
        );
        const soonData = await soonRes.json();

        const fetchDetails = async (movies) =>
          Promise.all(
            movies.map(async (adminMovie) => {
              const detailRes = await fetch(
                `http://localhost:4000/api/tmdb/movie/${adminMovie.tmdbId}`
              );
              const tmdbData = await detailRes.json();

              return {
                ...tmdbData,
                adminOrder: adminMovie.order,
                status: adminMovie.status
              };
            })
          );

        const detailedNow = await fetchDetails(nowData);
        const detailedSoon = await fetchDetails(soonData);

        setNowShowing(detailedNow);
        setComingSoon(detailedSoon);
      } catch (err) {
        console.error("Failed to load movies", err);
      }
    };

    fetchMovies();
  }, []);

  useEffect(() => {
    if (!nowShowing.length || isPaused) return;

    const interval = setInterval(() => {
      setHeroIndex((prev) =>
        prev === nowShowing.length - 1 ? 0 : prev + 1
      );
    }, 6000);

    return () => clearInterval(interval);
  }, [nowShowing, isPaused]);

  // 🔍 Search ONLY within approved movies
  useEffect(() => {
    if (!query) {
      setSearchResults([]);
      return;
    }

    const combined = [...nowShowing, ...comingSoon];
    const filtered = combined.filter((movie) =>
      movie.title.toLowerCase().includes(query.toLowerCase())
    );

    setSearchResults(filtered);
  }, [query, nowShowing, comingSoon]);

  const MovieRow = ({ title, movies }) => {
    const scrollRef = useRef(null);

    const scroll = (direction) => {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -800 : 800,
        behavior: "smooth",
      });
    };

    if (!movies.length) return null;

    return (
      <section className="px-8 pb-16">
        <h2 className="text-2xl font-bold mb-6">{title}</h2>

        <div className="relative group">
          <button
            onClick={() => scroll("left")}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black p-3 rounded-full z-10 opacity-0 group-hover:opacity-100 transition"
          >
            ◀
          </button>

          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scroll-smooth scrollbar-hide"
            style={{ scrollbarWidth: "none" }}
          >
            {movies.map((movie) => {
              const id = movie.id || movie.imdbID;
              const title = movie.title || movie.Title;
              const year =
                movie.release_date?.split("-")[0] || movie.Year;
              const poster =
                movie.poster
                  ? movie.poster
                  : movie.Poster !== "N/A"
                  ? movie.Poster
                  : "https://via.placeholder.com/300x450";

              return (
                <div
                  key={id}
                  onClick={() => navigate(`/movie/${id}`)}
                  className="relative flex-shrink-0 w-[220px] rounded-xl overflow-hidden cursor-pointer group transform transition duration-300 hover:scale-110 hover:-translate-y-2 hover:shadow-2xl"
                >
                  <img
                    src={poster}
                    alt={title}
                    className="w-full aspect-[2/3] object-cover"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition" />

                  {/* Info */}
                  <div className="absolute bottom-0 p-4 opacity-0 group-hover:opacity-100 transition">
                    <h3 className="text-white font-semibold text-sm">
                      {title}
                    </h3>
                    <p className="text-zinc-300 text-xs mb-2">
                      {year}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => scroll("right")}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black p-3 rounded-full z-10 opacity-0 group-hover:opacity-100 transition"
          >
            ▶
          </button>
        </div>
      </section>
    );
  };

  const displayMovies = query
    ? searchResults
    : [...nowShowing];

  const heroMovie = nowShowing[heroIndex];

  return (
    <div className="min-h-screen bg-black text-white">

      {/* 🎬 HERO SECTION */}
      {!query && heroMovie && (
        <section
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative min-h-[calc(100vh-80px)] w-full flex items-end px-20 pb-28 bg-cover bg-center transition-all duration-700"
          style={{
            backgroundImage: `url(${heroMovie.backdrop})`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />

          <div className="relative z-10 max-w-xl">
            <h1 className="text-6xl font-bold mb-6 animate-pulse">
              {heroMovie.title}
            </h1>
            <p className="text-zinc-300 mb-6 line-clamp-3">
              {heroMovie.overview}
            </p>

            <div className="flex items-center gap-4">
              <button
                onClick={() =>
                  navigate(`/movie/${heroMovie.id}`)
                }
                className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded font-semibold"
              >
                Book Now
              </button>
            </div>
          </div>

          {/* Left Arrow */}
          <button
            onClick={() =>
              setHeroIndex((prev) =>
                prev === 0 ? nowShowing.length - 1 : prev - 1
              )
            }
            className="absolute left-6 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black p-4 rounded-full text-xl transition"
          >
            ◀
          </button>

          {/* Right Arrow */}
          <button
            onClick={() =>
              setHeroIndex((prev) =>
                prev === nowShowing.length - 1 ? 0 : prev + 1
              )
            }
            className="absolute right-6 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black p-4 rounded-full text-xl transition"
          >
            ▶
          </button>
        </section>
      )}

      {!query && (
        <MovieRow title="Now Showing" movies={nowShowing} />
      )}

      {!query && (
        <MovieRow title="Coming Soon" movies={comingSoon} />
      )}

      {query && (
        <MovieRow title="Search Results" movies={searchResults} />
      )}
    </div>
  );
}

export default Home;