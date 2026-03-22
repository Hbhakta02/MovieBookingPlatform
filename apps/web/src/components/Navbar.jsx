import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setIsLoggedIn(false);
      setIsAdmin(false);
      return;
    }

    setIsLoggedIn(true);

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setIsAdmin(payload.role === "admin");
    } catch {
      setIsAdmin(false);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;

    navigate(`/?q=${search}`);
    setSearch("");
  };

  return (
    <nav className="sticky top-0 w-full z-50 bg-black/95 backdrop-blur-xl border-b border-zinc-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-extrabold tracking-wider text-red-600 hover:text-red-500 transition"
        >
          MOVIEBOOK
        </Link>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center bg-zinc-900/80 border border-zinc-800 rounded-full px-5 py-2 w-64 focus-within:border-red-600 transition"
        >
          <input
            type="text"
            placeholder="Search movies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-white placeholder-zinc-500 w-full"
          />
        </form>

        {/* Auth Buttons */}
        <div className="flex items-center gap-5">
          {!isLoggedIn ? (
            <>
              <Link
                to="/login"
                className="text-sm text-zinc-400 hover:text-white transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="bg-red-600 hover:bg-red-700 text-white text-sm px-5 py-2 rounded-md font-semibold transition duration-300 shadow-md hover:shadow-red-600/40"
              >
                Join Now
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-4">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="text-sm text-red-500 hover:text-red-400 font-semibold transition"
                >
                  Admin
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white text-sm px-5 py-2 rounded-md font-semibold transition duration-300 shadow-md hover:shadow-red-600/40"
              >
                Logout
              </button>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}