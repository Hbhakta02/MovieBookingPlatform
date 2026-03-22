import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(false);
  const [managedMovies, setManagedMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [expandedMovie, setExpandedMovie] = useState(null);
  const [showtimes, setShowtimes] = useState({});
  const [newShowtime, setNewShowtime] = useState({
    startDate: "",
    endDate: "",
    time: ""
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.role !== "admin") {
        navigate("/");
        return;
      }
      setAuthorized(true);
      fetchManagedMovies();
    } catch {
      navigate("/");
    }
  }, [navigate]);

  const fetchManagedMovies = async () => {
    const res = await fetch("http://localhost:4000/api/admin/movies", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setManagedMovies(data);
  };

  // 🔍 Live TMDB Search
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }

    const delay = setTimeout(() => {
      fetch(`http://localhost:4000/api/tmdb/search?q=${searchQuery}`)
        .then((res) => res.json())
        .then((data) => setSearchResults(data));
    }, 400);

    return () => clearTimeout(delay);
  }, [searchQuery]);

  const handleAddMovie = async (movie, status) => {
    await fetch("http://localhost:4000/api/admin/movies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title: movie.title,
        tmdbId: movie.id,
        status
      })
    });

    fetchManagedMovies();
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:4000/api/admin/movies/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });

    fetchManagedMovies();
  };

  const toggleStatus = async (movie) => {
    const newStatus =
      movie.status === "NOW_SHOWING" ? "COMING_SOON" : "NOW_SHOWING";

    await fetch(`http://localhost:4000/api/admin/movies/${movie.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    fetchManagedMovies();
  };

  const moveMovie = async (movieId, direction) => {
    await fetch(
      `http://localhost:4000/api/admin/movies/${movieId}/reorder`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ direction })
      }
    );

    fetchManagedMovies();
  };

  const handleDragReorder = async (draggedId, targetId) => {
    if (draggedId === targetId) return;

    // Determine which section the drag happened in
    const draggedMovie = managedMovies.find(m => m.id === draggedId);
    if (!draggedMovie) return;

    const sectionMovies = managedMovies
      .filter(m => m.status === draggedMovie.status)
      .sort((a, b) => a.order - b.order);

    const updated = [...sectionMovies];

    const draggedIndex = updated.findIndex(m => m.id === draggedId);
    const targetIndex = updated.findIndex(m => m.id === targetId);

    const [draggedItem] = updated.splice(draggedIndex, 1);
    updated.splice(targetIndex, 0, draggedItem);

    const orderedIds = updated.map(m => m.id);

    await fetch("http://localhost:4000/api/admin/movies/reorder-dnd", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ orderedIds })
    });

    fetchManagedMovies();
  };

  const fetchShowtimes = async (tmdbId) => {
    const res = await fetch(
      `http://localhost:4000/api/admin/movies/${tmdbId}/showtimes`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    const data = await res.json();
    setShowtimes((prev) => ({ ...prev, [tmdbId]: data }));
  };

  const handleAddShowtime = async (tmdbId) => {
    await fetch(
      `http://localhost:4000/api/admin/movies/${tmdbId}/showtimes`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          startDate: newShowtime.startDate,
          endDate: newShowtime.endDate,
          time: newShowtime.time
        })
      }
    );

    setNewShowtime({ startDate: "", endDate: "", time: "" });
    fetchShowtimes(tmdbId);
  };

  const handleDeleteShowtime = async (id, tmdbId) => {
    await fetch(
      `http://localhost:4000/api/admin/showtimes/${id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    fetchShowtimes(tmdbId);
  };

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-[#111827] text-white p-10">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* 🔍 Search Section */}
      <div className="bg-[#1f2937] p-8 rounded-xl shadow-lg mb-10">
        <h2 className="text-2xl font-semibold mb-6">Search & Add Movies</h2>

        <input
          type="text"
          placeholder="Search any movie..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#111827] border border-gray-700 rounded-lg px-4 py-3 mb-6 focus:outline-none focus:border-red-500"
        />

        <div className="space-y-4">
          {searchResults.map((movie) => (
            <div
              key={movie.id}
              className="bg-[#111827] border border-gray-800 p-4 rounded-lg flex justify-between items-center"
            >
              <div className="flex items-center gap-4">
                {movie.poster && (
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-16 h-24 object-cover rounded"
                  />
                )}
                <div>
                  <p className="font-semibold">{movie.title}</p>
                  <p className="text-sm text-gray-400">
                    TMDB ID: {movie.id}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleAddMovie(movie, "NOW_SHOWING")}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm"
                >
                  Now Showing
                </button>
                <button
                  onClick={() => handleAddMovie(movie, "COMING_SOON")}
                  className="bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-lg text-sm"
                >
                  Coming Soon
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🎬 Managed Movies */}
      <div className="bg-[#1f2937] p-8 rounded-xl shadow-lg">
        <h2 className="text-2xl font-semibold mb-8">Managed Movies</h2>

        {/* NOW SHOWING */}
        <div className="mb-10">
          <h3 className="text-xl font-bold mb-4 text-green-400">
            Now Showing
          </h3>

          <div className="space-y-3">
            {managedMovies
              .filter((movie) => movie.status === "NOW_SHOWING")
              .map((movie) => (
                <div
                  key={movie.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("movieId", movie.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const draggedId = e.dataTransfer.getData("movieId");
                    handleDragReorder(draggedId, movie.id);
                  }}
                  className="bg-[#111827] border border-gray-800 p-4 rounded-lg cursor-move hover:border-red-500 transition"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{movie.title}</p>
                      <p className="text-sm text-gray-400">
                        TMDB ID: {movie.tmdbId}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => {
                          setExpandedMovie(expandedMovie === movie.tmdbId ? null : movie.tmdbId);
                          fetchShowtimes(movie.tmdbId);
                        }}
                        className="text-purple-400 hover:text-purple-300 text-sm"
                      >
                        Showtimes
                      </button>

                      <button
                        onClick={() => toggleStatus(movie)}
                        className="text-blue-400 hover:text-blue-300 text-sm"
                      >
                        {movie.status === "NOW_SHOWING"
                          ? "Move to Coming Soon"
                          : "Move to Now Showing"}
                      </button>

                      <button
                        onClick={() => handleDelete(movie.id)}
                        className="text-red-500 hover:text-red-400 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {expandedMovie === movie.tmdbId && (
                    <div className="mt-6 bg-[#1f2937] p-6 rounded-lg">
                      <h4 className="text-lg font-semibold mb-4">Manage Showtimes</h4>

                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <input
                          type="date"
                          value={newShowtime.startDate}
                          onChange={(e) =>
                            setNewShowtime({ ...newShowtime, startDate: e.target.value })
                          }
                          className="bg-[#111827] border border-gray-700 px-3 py-2 rounded"
                          placeholder="Start Date"
                        />
                        <input
                          type="date"
                          value={newShowtime.endDate}
                          onChange={(e) =>
                            setNewShowtime({ ...newShowtime, endDate: e.target.value })
                          }
                          className="bg-[#111827] border border-gray-700 px-3 py-2 rounded"
                          placeholder="End Date"
                        />
                        <input
                          type="time"
                          value={newShowtime.time}
                          onChange={(e) =>
                            setNewShowtime({ ...newShowtime, time: e.target.value })
                          }
                          className="bg-[#111827] border border-gray-700 px-3 py-2 rounded"
                        />
                      </div>

                      <button
                        onClick={() => handleAddShowtime(movie.tmdbId)}
                        className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded mb-6"
                      >
                        Add Showtime
                      </button>

                      <div className="space-y-2">
                        {showtimes[movie.tmdbId]?.map((st) => (
                          <div
                            key={st.id}
                            className="flex justify-between items-center bg-[#111827] p-3 rounded"
                          >
                            <span>
                              {st.startDate} → {st.endDate} | {st.time}
                            </span>

                            <button
                              onClick={() =>
                                handleDeleteShowtime(st.id, movie.tmdbId)
                              }
                              className="text-red-500 text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>

        {/* COMING SOON */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-yellow-400">
            Coming Soon
          </h3>

          <div className="space-y-3">
            {managedMovies
              .filter((movie) => movie.status === "COMING_SOON")
              .map((movie) => (
                <div
                  key={movie.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("movieId", movie.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const draggedId = e.dataTransfer.getData("movieId");
                    handleDragReorder(draggedId, movie.id);
                  }}
                  className="bg-[#111827] border border-gray-800 p-4 rounded-lg cursor-move hover:border-red-500 transition"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{movie.title}</p>
                      <p className="text-sm text-gray-400">
                        TMDB ID: {movie.tmdbId}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => {
                          setExpandedMovie(expandedMovie === movie.tmdbId ? null : movie.tmdbId);
                          fetchShowtimes(movie.tmdbId);
                        }}
                        className="text-purple-400 hover:text-purple-300 text-sm"
                      >
                        Showtimes
                      </button>

                      <button
                        onClick={() => toggleStatus(movie)}
                        className="text-blue-400 hover:text-blue-300 text-sm"
                      >
                        {movie.status === "NOW_SHOWING"
                          ? "Move to Coming Soon"
                          : "Move to Now Showing"}
                      </button>

                      <button
                        onClick={() => handleDelete(movie.id)}
                        className="text-red-500 hover:text-red-400 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {expandedMovie === movie.tmdbId && (
                    <div className="mt-6 bg-[#1f2937] p-6 rounded-lg">
                      <h4 className="text-lg font-semibold mb-4">Manage Showtimes</h4>

                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <input
                          type="date"
                          value={newShowtime.startDate}
                          onChange={(e) =>
                            setNewShowtime({ ...newShowtime, startDate: e.target.value })
                          }
                          className="bg-[#111827] border border-gray-700 px-3 py-2 rounded"
                          placeholder="Start Date"
                        />
                        <input
                          type="date"
                          value={newShowtime.endDate}
                          onChange={(e) =>
                            setNewShowtime({ ...newShowtime, endDate: e.target.value })
                          }
                          className="bg-[#111827] border border-gray-700 px-3 py-2 rounded"
                          placeholder="End Date"
                        />
                        <input
                          type="time"
                          value={newShowtime.time}
                          onChange={(e) =>
                            setNewShowtime({ ...newShowtime, time: e.target.value })
                          }
                          className="bg-[#111827] border border-gray-700 px-3 py-2 rounded"
                        />
                      </div>

                      <button
                        onClick={() => handleAddShowtime(movie.tmdbId)}
                        className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded mb-6"
                      >
                        Add Showtime
                      </button>

                      <div className="space-y-2">
                        {showtimes[movie.tmdbId]?.map((st) => (
                          <div
                            key={st.id}
                            className="flex justify-between items-center bg-[#111827] p-3 rounded"
                          >
                            <span>
                              {st.startDate} → {st.endDate} | {st.time}
                            </span>

                            <button
                              onClick={() =>
                                handleDeleteShowtime(st.id, movie.tmdbId)
                              }
                              className="text-red-500 text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}