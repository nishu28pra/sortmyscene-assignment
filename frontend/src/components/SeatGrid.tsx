"use client";

type SeatGridProps = {
  seats: any[];
  selectedSeats: string[];
  setSelectedSeats: React.Dispatch<React.SetStateAction<string[]>>;
  disabled?: boolean;
};

export default function SeatGrid({
  seats,
  selectedSeats,
  setSelectedSeats,
  disabled = false,
}: SeatGridProps) {
  const toggleSeat = (seat: any) => {
    if (seat.status !== "available" || disabled) return;

    if (selectedSeats.includes(seat.seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seat.seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seat.seatNumber]);
    }
  };

  const getSeatColor = (seat: any) => {
    if (seat.status === "booked") {
      return "bg-red-600 cursor-not-allowed shadow-md";
    }
    if (seat.status === "reserved") {
      return "bg-yellow-500 cursor-not-allowed shadow-md";
    }
    if (selectedSeats.includes(seat.seatNumber)) {
      return disabled
        ? "bg-blue-400 text-white cursor-not-allowed shadow-md"
        : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg scale-105 cursor-pointer";
    }
    if (disabled) {
      return "bg-green-200 text-green-800 opacity-70 cursor-not-allowed";
    }
    return "bg-green-500 text-white hover:bg-green-600 cursor-pointer shadow-md hover:shadow-lg transform hover:scale-105";
  };

  return (
    <div className="w-full">
      {/* Legend */}
      <div className="mb-6 flex flex-wrap gap-4 sm:gap-6 bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-5 h-5 sm:w-8 sm:h-8 bg-green-500 rounded shadow-md flex-shrink-0"></div>
          <span className="text-sm sm:text-base font-semibold text-gray-900">Available</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-5 h-5 sm:w-8 sm:h-8 bg-blue-600 rounded shadow-md flex-shrink-0"></div>
          <span className="text-sm sm:text-base font-semibold text-gray-900">Selected</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-5 h-5 sm:w-8 sm:h-8 bg-yellow-500 rounded shadow-md flex-shrink-0"></div>
          <span className="text-sm sm:text-base font-semibold text-gray-900">Reserved</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-5 h-5 sm:w-8 sm:h-8 bg-red-600 rounded shadow-md flex-shrink-0"></div>
          <span className="text-sm sm:text-base font-semibold text-gray-900">Booked</span>
        </div>
      </div>

      {/* Screen indicator */}
      <div className="mb-6 flex flex-col items-center gap-2">
        <div className="w-full max-w-2xl h-2 sm:h-3 rounded-t-full bg-gradient-to-r from-blue-300 via-blue-500 to-blue-300 shadow-[0_8px_18px_-4px_rgba(37,99,235,0.55)]" />
        <span className="text-[10px] sm:text-xs tracking-[0.3em] text-gray-400 font-semibold uppercase">
          Screen this way
        </span>
      </div>

      {/* Seats Grid — auto-fills columns based on available width, no more fixed grid-cols-5 */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(48px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(56px,1fr))] gap-2 sm:gap-3 md:gap-4 p-3 sm:p-6 bg-gray-100 rounded-lg border-2 border-gray-300">
        {seats.map((seat) => (
          <button
            key={seat._id}
            onClick={() => toggleSeat(seat)}
            disabled={disabled || seat.status !== "available"}
            className={`aspect-square p-1 sm:p-2 rounded-lg border-2 border-gray-400 font-bold text-xs sm:text-base transition-all duration-200 ${getSeatColor(
              seat
            )} text-center flex items-center justify-center`}
            title={`Seat ${seat.seatNumber} - ${seat.status}`}
          >
            <span>{seat.seatNumber}</span>
          </button>
        ))}
      </div>

      {/* Selected Seats Summary */}
      {selectedSeats.length > 0 && (
        <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-blue-50 border-2 border-blue-200 rounded-lg">
          <p className="font-bold text-gray-900 mb-3 text-base sm:text-lg">
            📍 Selected Seats ({selectedSeats.length}):
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedSeats.map((seat) => (
              <span
                key={seat}
                className="bg-blue-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-bold shadow-md text-sm sm:text-base"
              >
                {seat}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}