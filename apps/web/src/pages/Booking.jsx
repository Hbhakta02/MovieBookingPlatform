import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function Booking() {
  const { id, location, date, time } = useParams();
  const navigate = useNavigate();
  const decodedTime = decodeURIComponent(time || "");
  const [movieTitle, setMovieTitle] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);

  const [adult, setAdult] = useState(0);
  const [child, setChild] = useState(0);
  const [senior, setSenior] = useState(0);

  const ADULT_PRICE = 14;
  const CHILD_PRICE = 10;
  const SENIOR_PRICE = 11;

  const rows = ["A", "B", "C", "D", "E", "F"];
  const seatsPerRow = 8;
  const takenSeats = ["A3", "A4", "B6", "C2", "D5", "E7"];

  useEffect(() => {
    fetch(`http://localhost:4000/api/tmdb/movie/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.title) {
          setMovieTitle(data.title);
        }
      })
      .catch((err) => console.error("Failed to fetch movie:", err));
  }, [id]);

  const total =
    adult * ADULT_PRICE +
    child * CHILD_PRICE +
    senior * SENIOR_PRICE;

  const totalTickets = adult + child + senior;

  useEffect(() => {
    setSelectedSeats((prev) => prev.slice(0, totalTickets));
  }, [totalTickets]);

  const toggleSeat = (seatId) => {
    if (takenSeats.includes(seatId)) return;

    setSelectedSeats((prev) => {
      const alreadySelected = prev.includes(seatId);

      if (alreadySelected) {
        return prev.filter((seat) => seat !== seatId);
      }

      if (prev.length >= totalTickets) {
        return prev;
      }

      return [...prev, seatId];
    });
  };

  const handleCheckout = () => {
    if (total === 0 || totalTickets === 0) return;
    if (selectedSeats.length !== totalTickets) return;

    const barcode = Math.floor(
      100000000000 + Math.random() * 900000000000
    ).toString();

    navigate("/confirmation", {
      state: {
        movieTitle,
        location,
        date,
        time: decodedTime,
        total,
        seatNumber: selectedSeats.join(", "),
        barcode
      }
    });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl bg-zinc-900 rounded-3xl shadow-2xl p-10 space-y-10">
        <div className="space-y-2 border-b border-zinc-800 pb-6">
          <h1 className="text-3xl font-bold">Confirm Your Booking</h1>
          <p className="text-zinc-400">Review your details before checkout</p>
        </div>

        <div className="space-y-4 text-lg bg-zinc-800/50 p-6 rounded-2xl">
          <div className="flex justify-between">
            <span className="text-zinc-400">Movie</span>
            <span className="font-medium">{movieTitle || id}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-zinc-400">Location</span>
            <span className="font-medium">{location}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-zinc-400">Date</span>
            <span className="font-medium">{date}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-zinc-400">Showtime</span>
            <span className="font-medium">{decodedTime}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-zinc-400">Selected Seats</span>
            <span className="font-medium">
              {selectedSeats.length ? selectedSeats.join(", ") : "None"}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Select Tickets</h2>

          {/* Adult */}
          <div className="flex justify-between items-center bg-zinc-800 p-4 rounded-xl">
            <span>Adult (${ADULT_PRICE})</span>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setAdult(Math.max(0, adult - 1))}
                className="w-8 h-8 flex items-center justify-center bg-zinc-700 rounded-lg hover:bg-zinc-600"
              >
                −
              </button>
              <span className="w-6 text-center">{adult}</span>
              <button
                onClick={() => setAdult(adult + 1)}
                className="w-8 h-8 flex items-center justify-center bg-zinc-700 rounded-lg hover:bg-zinc-600"
              >
                +
              </button>
            </div>
          </div>

          {/* Child */}
          <div className="flex justify-between items-center bg-zinc-800 p-4 rounded-xl">
            <span>Child (${CHILD_PRICE})</span>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setChild(Math.max(0, child - 1))}
                className="w-8 h-8 flex items-center justify-center bg-zinc-700 rounded-lg hover:bg-zinc-600"
              >
                −
              </button>
              <span className="w-6 text-center">{child}</span>
              <button
                onClick={() => setChild(child + 1)}
                className="w-8 h-8 flex items-center justify-center bg-zinc-700 rounded-lg hover:bg-zinc-600"
              >
                +
              </button>
            </div>
          </div>

          {/* Senior */}
          <div className="flex justify-between items-center bg-zinc-800 p-4 rounded-xl">
            <span>Senior (${SENIOR_PRICE})</span>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSenior(Math.max(0, senior - 1))}
                className="w-8 h-8 flex items-center justify-center bg-zinc-700 rounded-lg hover:bg-zinc-600"
              >
                −
              </button>
              <span className="w-6 text-center">{senior}</span>
              <button
                onClick={() => setSenior(senior + 1)}
                className="w-8 h-8 flex items-center justify-center bg-zinc-700 rounded-lg hover:bg-zinc-600"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Choose Seats</h2>
            <span className="text-sm text-zinc-400">
              Select {totalTickets || 0} seat{totalTickets === 1 ? "" : "s"}
            </span>
          </div>

          <div className="bg-zinc-800/50 p-6 rounded-2xl space-y-4">
            <div className="w-full h-3 bg-zinc-700 rounded-full mb-4" />
            <p className="text-center text-zinc-400 text-sm mb-4">Screen</p>

            <div className="space-y-3">
              {rows.map((row) => (
                <div key={row} className="flex items-center gap-3">
                  <span className="w-5 text-sm text-zinc-400">{row}</span>
                  <div className="grid grid-cols-8 gap-2">
                    {Array.from({ length: seatsPerRow }, (_, i) => {
                      const seatId = `${row}${i + 1}`;
                      const isTaken = takenSeats.includes(seatId);
                      const isSelected = selectedSeats.includes(seatId);

                      return (
                        <button
                          key={seatId}
                          onClick={() => toggleSeat(seatId)}
                          disabled={isTaken || totalTickets === 0}
                          className={`w-10 h-10 rounded-lg text-xs font-medium transition ${
                            isTaken
                              ? "bg-zinc-700 text-zinc-500 cursor-not-allowed"
                              : isSelected
                              ? "bg-white text-black"
                              : "bg-zinc-600 hover:bg-zinc-500 text-white"
                          }`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-4 pt-4 text-sm text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-zinc-600 inline-block" />
                Available
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-white inline-block" />
                Selected
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded bg-zinc-700 inline-block" />
                Taken
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-6 flex justify-between text-2xl font-bold">
          <span>Total</span>
          <span>${total}</span>
        </div>

        <button
          onClick={handleCheckout}
          disabled={total === 0 || totalTickets === 0 || selectedSeats.length !== totalTickets}
          className={`w-full py-4 rounded-2xl font-semibold text-lg transition ${
            total === 0 || totalTickets === 0 || selectedSeats.length !== totalTickets
              ? "bg-zinc-700 text-zinc-500 cursor-not-allowed"
              : "bg-white text-black hover:opacity-90"
          }`}
        >
          {totalTickets === 0
            ? "Select Tickets First"
            : selectedSeats.length !== totalTickets
            ? `Choose ${Math.max(totalTickets - selectedSeats.length, 0)} More Seat${Math.max(totalTickets - selectedSeats.length, 0) === 1 ? "" : "s"}`
            : "Complete Purchase"}
        </button>
      </div>
    </div>
  );
}

export default Booking;