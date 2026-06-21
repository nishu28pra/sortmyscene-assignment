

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

  const getSeatStyle = (seat: any) => {
    if (seat.status === "booked") {
      return "bg-[var(--color-coral)] text-[var(--color-curtain)] cursor-not-allowed opacity-90";
    }
    if (seat.status === "reserved") {
      return "bg-[var(--color-violet)] text-[var(--color-curtain)] cursor-not-allowed opacity-90";
    }
    if (selectedSeats.includes(seat.seatNumber)) {
      return disabled
        ? "bg-[var(--color-gold)] text-[var(--color-curtain)] opacity-70 cursor-not-allowed"
        : "bg-[var(--color-gold)] text-[var(--color-curtain)] shadow-[0_0_0_3px_rgba(244,185,66,0.25)] scale-105 cursor-pointer";
    }
    if (disabled) {
      return "bg-[var(--color-emerald)] text-[var(--color-curtain)] opacity-40 cursor-not-allowed";
    }
    return "bg-[var(--color-emerald)] text-[var(--color-curtain)] cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_8px_18px_-6px_rgba(43,201,160,0.6)]";
  };

  return (
    <div className="w-full">
      {/* Screen indicator */}
      <div className="mb-7 flex flex-col items-center gap-2.5">
        <div className="w-full max-w-xl h-[10px] rounded-t-full bg-[linear-gradient(90deg,transparent,var(--color-gold)_50%,transparent)] shadow-[0_14px_36px_-6px_rgba(244,185,66,0.5)] animate-screen-glow" />
        <span className="font-[family-name:var(--font-mono)] text-[10px] sm:text-xs tracking-[0.35em] text-[var(--color-ink-muted)] uppercase">
          Screen this way
        </span>
      </div>

      {/* Legend */}
      <div className="mb-6 flex flex-wrap gap-4 sm:gap-6 bg-[var(--color-curtain-raised)] p-3 sm:p-4 rounded-xl border border-[var(--color-curtain-line)]">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-[5px] bg-[var(--color-emerald)] flex-shrink-0" />
          <span className="text-sm font-semibold text-[var(--color-paper)]">Available</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-[5px] bg-[var(--color-gold)] flex-shrink-0" />
          <span className="text-sm font-semibold text-[var(--color-paper)]">Selected</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-[5px] bg-[var(--color-violet)] flex-shrink-0" />
          <span className="text-sm font-semibold text-[var(--color-paper)]">Reserved</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-[5px] bg-[var(--color-coral)] flex-shrink-0" />
          <span className="text-sm font-semibold text-[var(--color-paper)]">Booked</span>
        </div>
      </div>

      {/* Seats Grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(46px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(54px,1fr))] gap-2 sm:gap-3 md:gap-3.5 p-3 sm:p-6 bg-[var(--color-curtain-raised)] rounded-xl border border-[var(--color-curtain-line)]">
        {seats.map((seat) => (
          <button
            key={seat._id}
            onClick={() => toggleSeat(seat)}
            disabled={disabled || seat.status !== "available"}
            className={`aspect-square rounded-[7px_7px_3px_3px] font-[family-name:var(--font-mono)] font-semibold text-[11px] sm:text-sm transition-all duration-150 ${getSeatStyle(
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
        <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-[var(--color-curtain-raised)] border border-[var(--color-gold-dim)] rounded-xl">
          <p className="font-bold text-[var(--color-paper)] mb-3 text-sm sm:text-base">
            📍 Selected Seats ({selectedSeats.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedSeats.map((seat) => (
              <span
                key={seat}
                className="bg-[var(--color-gold)] text-[var(--color-curtain)] px-3 py-1.5 rounded-lg font-[family-name:var(--font-mono)] font-bold text-sm"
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