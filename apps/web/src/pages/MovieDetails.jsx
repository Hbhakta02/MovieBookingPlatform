import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

function parseISODateLocal(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDateChip(iso) {
  const dt = parseISODateLocal(iso);
  return dt.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

function formatTime12h(t) {
  const [hh, mm] = t.split(":");
  const date = new Date();
  date.setHours(Number(hh), Number(mm || 0), 0, 0);
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedLocation, setSelectedLocation] = useState("AMC Lubbock 16");

  const locations = [
    "AMC Lubbock 16",
    "Cinemark Tinseltown",
    "Premiere Cinema",
    "Alamo Drafthouse"
  ];

  useEffect(() => {
    fetch(`http://localhost:4000/api/tmdb/movie/${id}`)
      .then(res => res.json())
      .then(data => {
        console.log("FRONTEND RECEIVED:", data);
        setMovie(data);
      });

    fetch(`http://localhost:4000/api/showtimes/${id}`)
      .then(res => res.json())
      .then(data => setShowtimes(data || []));
  }, [id]);

  const dates = (() => {
    if (!showtimes.length) return [];

    // Find earliest startDate and latest endDate
    const minStart = showtimes.reduce((min, st) =>
      !min || st.startDate < min ? st.startDate : min,
      null
    );

    const maxEnd = showtimes.reduce((max, st) =>
      !max || st.endDate > max ? st.endDate : max,
      null
    );

    if (!minStart || !maxEnd) return [];

    const result = [];
    let current = parseISODateLocal(minStart);
    const end = parseISODateLocal(maxEnd);

    while (current <= end) {
      const y = current.getFullYear();
      const m = String(current.getMonth() + 1).padStart(2, "0");
      const d = String(current.getDate()).padStart(2, "0");

      result.push(`${y}-${m}-${d}`);
      current.setDate(current.getDate() + 1);
    }

    return result;
  })();

  if (!movie) return <div className="text-white p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-zinc-950 text-white py-12 px-6">
      <div className="max-w-6xl mx-auto">
      <Link to="/" className="text-zinc-400 hover:text-white mb-6 inline-block">
        ← Back
      </Link>

      <div className="flex flex-col md:flex-row gap-10">
        {movie.poster ? (
          <img
            src={movie.poster}
            className="w-72 rounded-2xl shadow-2xl"
            alt={movie.title}
          />
        ) : (
          <div className="w-72 h-96 bg-zinc-800 rounded-2xl flex items-center justify-center text-zinc-500">
            No Poster
          </div>
        )}

        <div className="flex-1">
          <h1 className="text-4xl font-bold mb-3">{movie.title}</h1>
          <p className="text-zinc-400 mb-4">{movie.release_date}</p>
          <p className="mb-6 max-w-2xl text-zinc-300">{movie.overview}</p>

          <div className="flex flex-wrap gap-3 mb-6">
            {movie.genres?.map((genre) => (
              <span
                key={genre}
                className="bg-zinc-800 px-3 py-1 rounded-full text-sm"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Location Picker */}
      <div className="mt-16">
        <h2 className="text-xl font-semibold mb-3">Select Location</h2>
        <select
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
          className="bg-zinc-800 px-4 py-3 rounded-xl w-full max-w-md"
        >
          {locations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>
      </div>

      {/* Date Picker */}
      <div className="mt-16">
        <h2 className="text-xl font-semibold mb-3">Select Date</h2>
        <div className="flex gap-3 flex-wrap">
          {dates.map(date => (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`px-4 py-2 rounded-xl transition ${
                selectedDate === date
                  ? "bg-white text-black"
                  : "bg-zinc-800 hover:bg-zinc-700"
              }`}
            >
              {formatDateChip(date)}
            </button>
          ))}
        </div>
      </div>

      {/* Showtimes */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-3">Showtimes</h2>

        <div className="flex gap-3 flex-wrap">
          {showtimes
            .filter((st) => {
              if (!st.startDate || !st.endDate) return false;

              return selectedDate >= st.startDate && selectedDate <= st.endDate;
            })
            .map((st) => (
              <button
                key={st.id}
                onClick={() => {
                  const token = localStorage.getItem("token");

                  if (!token) {
                    navigate("/login");
                  } else {
                    navigate(
                      `/book/${id}/${encodeURIComponent(selectedLocation)}/${selectedDate}/${encodeURIComponent(st.time)}`
                    );
                  }
                }}
                className="bg-zinc-800 hover:bg-white hover:text-black px-4 py-2 rounded-xl transition"
              >
                {formatTime12h(st.time)}
              </button>
            ))}
        </div>
      </div>

      {/* Cast */}
      <div className="mt-20">
        <h2 className="text-2xl font-semibold mb-8">Cast</h2>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {movie.cast?.slice(0, 12).map((actor) => (
            <div
              key={actor.id}
              className="min-w-[180px] bg-zinc-900 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300"
            >
              {actor.profile ? (
                <img
                  src={actor.profile}
                  alt={actor.name}
                  className="w-full h-64 object-cover"
                />
              ) : (
                <div className="w-full h-64 bg-zinc-800 flex items-center justify-center text-zinc-500 text-xs">
                  No Image
                </div>
              )}
              <div className="p-4">
                <p className="font-semibold text-sm truncate">
                  {actor.name}
                </p>
                <p className="text-zinc-400 text-xs truncate">
                  {actor.character}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trailer */}
      {movie.trailerKey && (
        <div className="mt-20">
          <h2 className="text-2xl font-semibold mb-8">Trailer</h2>
          <div className="aspect-video rounded-2xl overflow-hidden shadow-xl">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${movie.trailerKey}`}
              allowFullScreen
            />
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default MovieDetails;