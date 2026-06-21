
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getEventById,
  reserveSeats,
  confirmBooking,
} from "@/src/api/booking.api";
import LoadingSpinner from "@/src/components/LoadingSpinner";
import SeatGrid from "@/src/components/SeatGrid";
import Timer from "@/src/components/Timer";
import Toast, { ToastProps } from "@/src/components/Toast";
import ConfirmationModal from "@/src/components/ConfirmationModal";

const RESERVATION_SECONDS = 10 * 60; // 10-minute hold, per the brief
const POLL_INTERVAL_MS = 7000; // how often we refresh seat status for OTHER users' activity

type Reservation = {
  reservationId: string;
  expiresAt?: string;
};

export default function EventBookingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [event, setEvent] = useState<any>(null);
  const [seats, setSeats] = useState<any[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastProps | null>(null);

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [isReserving, setIsReserving] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const [showBookModal, setShowBookModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const reservationRef = useRef<Reservation | null>(null);
  useEffect(() => {
    reservationRef.current = reservation;
  }, [reservation]);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getEventById(id);
      setEvent(data.event);
      setSeats(data.seats || []);
    } catch (error: any) {
      setToast({
        message: error.message || "Failed to load this event",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  const refreshSeats = useCallback(async () => {
    try {
      const data = await getEventById(id);
      setSeats(data.seats || []);
    } catch {
      //
    }
  }, [id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isReserving && !isConfirming && !isCancelling) {
        refreshSeats();
      }
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refreshSeats, isReserving, isConfirming, isCancelling]);

  const handleReserve = async () => {
    if (selectedSeats.length === 0) return;
    setIsReserving(true);
    try {
      const result = await reserveSeats({
        
        userId: "user123",
        eventId: id,
        seatNumbers: selectedSeats,
      });
      setReservation({ reservationId: result._id, expiresAt: result.expiresAt });
      console.log("Reserve API response:", result);

      console.log("Saved reservation:", {
  reservationId: result._id,
  expiresAt: result.expiresAt,
});

      setToast({
        message: "Seats reserved — complete your booking within 10 minutes.",
        type: "success",
      });
      await refreshSeats();
    } catch (error: any) {
      setToast({
        message: error.message || "Couldn't reserve those seats — someone may have just taken them.",
        type: "error",
      });
      await refreshSeats();
      setSelectedSeats([]);
    } finally {
      setIsReserving(false);
    }
  };

  const releaseReservation = useCallback(
    async (silent = false) => {
      const active = reservationRef.current;
      if (!active) return;
      setIsCancelling(true);
      try {
        await cancelReservation(id, active.reservationId);
      } catch {
      } finally {
        setReservation(null);
        setSelectedSeats([]);
        setIsCancelling(false);
        await refreshSeats();
        if (!silent) {
          setToast({ message: "Reservation released — seats are available again.", type: "info" });
        }
      }
    },
    [id, refreshSeats]
  );

  const handleExpire = useCallback(() => {
    setToast({
      message: "Your 10-minute hold expired. Seats have been released.",
      type: "warning",
    });
    releaseReservation(true);
  }, [releaseReservation]);

  const handleConfirmBooking = async () => {
      console.log("Reservation:", reservation);

      
    if (!reservation) return;
    setIsConfirming(true);
    try {
      await confirmBooking({ reservationId: reservation.reservationId });
      setShowBookModal(false);
      setToast({ message: "Booking confirmed — enjoy the show! 🎉", type: "success" });
      setReservation(null);
      setSelectedSeats([]);
      setTimeout(() => router.push("/"), 1500);
    } catch (error: any) {
      setToast({ message: error.message || "Booking failed — please try again.", type: "error" });
      await refreshSeats();
    } finally {
      setIsConfirming(false);
    }
  };

  const formatDate = (dateString: string) =>
    dateString
      ? new Date(dateString).toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

  const pricePerSeat = (seatNumber: string) => {
    const seat = seats.find((s) => s.seatNumber === seatNumber);
    return seat?.price ?? event?.pricePerSeat ?? event?.price ?? 0;
  };
  const totalPrice = selectedSeats.reduce((sum, s) => sum + pricePerSeat(s), 0);

  if (loading) return <LoadingSpinner />;

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-curtain)] p-6 text-center">
        <div>
          <p className="text-xl text-[var(--color-ink-muted)] mb-4">We couldn&rsquo;t find that event.</p>
          <Link href="/" className="text-[var(--color-gold)] font-bold hover:underline">
            ← Back to events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-curtain)] pb-32">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[var(--color-gold)] font-bold text-sm mb-6 hover:underline"
        >
          ← Back to events
        </Link>

        <div className="mb-6 sm:mb-8">
          <h1 className="font-[family-name:var(--font-display)] font-normal text-4xl sm:text-5xl lg:text-6xl tracking-wide text-[var(--color-paper)] leading-[0.95] mb-3">
            {event.name}
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[var(--color-ink-muted)]">
            <span className="flex items-center gap-2 font-medium text-sm">
              📍 {event.venue}
            </span>
            <span className="flex items-center gap-2 font-medium text-sm">
              📅 {formatDate(event.dateTime)}
            </span>
          </div>
        </div>

        {reservation && (
          <div className="mb-7">
            <Timer
              key={reservation.reservationId}
              initialSeconds={RESERVATION_SECONDS}
              onExpire={handleExpire}
            />
          </div>
        )}

        <SeatGrid
          seats={seats}
          selectedSeats={selectedSeats}
          setSelectedSeats={setSelectedSeats}
          disabled={!!reservation || isReserving}
        />
      </div>

      {/* Sticky ticket-stub booking bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 sm:px-6 sm:pb-6">
          <div className="max-w-2xl mx-auto bg-[var(--color-curtain-raised)] border border-[var(--color-curtain-line)] rounded-2xl shadow-[0_24px_60px_-18px_rgba(0,0,0,0.65)] flex flex-col sm:flex-row items-stretch overflow-hidden animate-rise-in">
            {/* Stub / summary half */}
            <div className="relative flex-1 px-5 py-4 sm:py-4">
              <div className="hidden sm:block ticket-notch -right-2.5 -top-2.5" />
              <div className="hidden sm:block ticket-notch -right-2.5 -bottom-2.5" />
              <div className="hidden sm:block absolute right-0 top-0 bottom-0 border-r-2 border-dashed border-[var(--color-curtain-line)]" />
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.15em] text-[var(--color-ink-muted)] uppercase mb-1">
                Your selection
              </p>
              <p className="font-bold text-[var(--color-paper)] text-sm sm:text-base">
                {selectedSeats.length} seat{selectedSeats.length > 1 ? "s" : ""} · {selectedSeats.join(", ")}
              </p>
              {totalPrice > 0 && (
                <p className="font-[family-name:var(--font-mono)] text-[var(--color-gold)] text-sm mt-0.5">
                  ₹{totalPrice}
                </p>
              )}
            </div>

            {/* Action half */}
            <div className="flex items-center gap-3 p-4 sm:p-4 border-t sm:border-t-0 border-[var(--color-curtain-line)]">
              {!reservation ? (
                <button
                  onClick={handleReserve}
                  disabled={isReserving}
                  className="flex-1 sm:flex-none bg-[var(--color-gold)] text-[var(--color-curtain)] font-bold text-sm py-3 px-6 rounded-lg hover:brightness-110 disabled:opacity-50 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {isReserving && (
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[var(--color-curtain)] border-t-transparent animate-spin" />
                  )}
                  Reserve Seats
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setShowCancelModal(true)}
                    disabled={isCancelling}
                    className="px-4 sm:px-5 py-3 border-[1.5px] border-[var(--color-curtain-line)] rounded-lg font-bold text-sm text-[var(--color-paper)] hover:border-[var(--color-coral)] hover:text-[var(--color-coral)] disabled:opacity-50 transition-all duration-200"
                  >
                    Release
                  </button>
                  <button
                    onClick={() => setShowBookModal(true)}
                    disabled={isConfirming}
                    className="flex-1 sm:flex-none bg-[var(--color-gold)] text-[var(--color-curtain)] font-bold text-sm py-3 px-6 rounded-lg hover:brightness-110 disabled:opacity-50 transition-all duration-200"
                  >
                    Book Now
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showBookModal && (
        <ConfirmationModal
          title="Confirm your booking"
          message="This can't be undone — your seats are locked in the moment you confirm."
          confirmText="Confirm & Book"
          cancelText="Go back"
          isLoading={isConfirming}
          onConfirm={handleConfirmBooking}
          onCancel={() => setShowBookModal(false)}
          rows={[
            { label: "Event", value: event.name },
            { label: "Seats", value: selectedSeats.join(", ") },
            ...(totalPrice > 0 ? [{ label: "Total", value: `₹${totalPrice}` }] : []),
          ]}
        />
      )}

      {showCancelModal && (
        <ConfirmationModal
          title="Release these seats?"
          message="Your held seats will go back on sale immediately for other guests."
          confirmText="Release Seats"
          cancelText="Keep Holding"
          tone="danger"
          isLoading={isCancelling}
          onConfirm={async () => {
            await releaseReservation();
            setShowCancelModal(false);
          }}
          onCancel={() => setShowCancelModal(false)}
        />
      )}

      {toast && (
        <div className="fixed bottom-28 inset-x-4 sm:inset-x-auto sm:right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}

function cancelReservation(id: string, reservationId: string) {
  throw new Error("Function not implemented.");
}