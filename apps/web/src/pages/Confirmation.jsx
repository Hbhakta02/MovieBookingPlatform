import { useLocation, useNavigate } from "react-router-dom";

function Confirmation() {
  const locationState = useLocation();
  const navigate = useNavigate();

  const booking = locationState.state;

  if (!booking) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4">No Booking Found</h1>
          <button
            onClick={() => navigate("/")}
            className="bg-white text-black px-6 py-2 rounded-xl"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const { movieTitle, location, date, time, total, seatNumber, barcode } = booking;

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl bg-zinc-900 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-zinc-800 to-zinc-700 p-8 text-center">
          <h1 className="text-3xl font-bold">🎬 Ticket Confirmed</h1>
          <p className="text-zinc-300 mt-2">Enjoy your movie night</p>
        </div>

        {/* Ticket Body */}
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-6 text-lg">
            <div>
              <p className="text-zinc-400 text-sm">Movie</p>
              <p className="font-semibold">{movieTitle}</p>
            </div>

            <div>
              <p className="text-zinc-400 text-sm">Location</p>
              <p className="font-semibold">{location}</p>
            </div>

            <div>
              <p className="text-zinc-400 text-sm">Date</p>
              <p className="font-semibold">{date}</p>
            </div>

            <div>
              <p className="text-zinc-400 text-sm">Showtime</p>
              <p className="font-semibold">{time}</p>
            </div>

            <div>
              <p className="text-zinc-400 text-sm">Seat</p>
              <p className="font-semibold text-green-400">{seatNumber}</p>
            </div>

            <div>
              <p className="text-zinc-400 text-sm">Total Paid</p>
              <p className="font-semibold">${total}</p>
            </div>
          </div>

          {/* Barcode */}
          <div className="mt-10 text-center">
            <div className="bg-white h-20 flex items-center justify-center rounded-xl overflow-hidden">
              <div className="flex gap-[2px]">
                {barcode.split("").map((digit, index) => (
                  <div
                    key={index}
                    className={`h-16 ${
                      parseInt(digit) % 2 === 0
                        ? "w-1 bg-black"
                        : "w-2 bg-black"
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-zinc-500 text-xs mt-2 font-mono">
              {barcode}
            </p>
          </div>

          <div className="pt-8 border-t border-zinc-800 text-center">
            <button
              onClick={() => navigate("/")}
              className="bg-white text-black px-8 py-3 rounded-2xl font-semibold hover:opacity-90"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Confirmation;