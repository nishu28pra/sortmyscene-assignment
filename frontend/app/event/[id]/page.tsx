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
      setReservation({ reservationId: result.reservationId, expiresAt: result.expiresAt });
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
          setToast({ message: "Reservation cancelled — seats are available again.", type: "info" });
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 text-center">
        <div>
          <p className="text-xl text-gray-600 mb-4">We couldn't find that event.</p>
          <Link href="/" className="text-blue-600 font-bold hover:underline">
            ← Back to events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 pb-28">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-blue-600 font-bold mb-6 hover:underline"
        >
          ← Back to events
        </Link>

        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-2">
            {event.name}
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-gray-700">
            <span className="flex items-center gap-2 font-medium text-sm sm:text-base">
              📍 {event.venue}
            </span>
            <span className="flex items-center gap-2 font-medium text-sm sm:text-base">
              📅 {formatDate(event.dateTime)}
            </span>
          </div>
        </div>

        {reservation && (
          <div className="mb-6">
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

      {/* Sticky booking bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-2xl z-40">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="text-center sm:text-left">
              <p className="font-bold text-gray-900 text-sm sm:text-base">
                {selectedSeats.length} seat{selectedSeats.length > 1 ? "s" : ""} selected
              </p>
              {totalPrice > 0 && (
                <p className="text-gray-600 font-medium text-sm sm:text-base">
                  Total: ₹{totalPrice}
                </p>
              )}
            </div>

            <div className="flex gap-3 w-full sm:w-auto">
              {!reservation ? (
                <button
                  onClick={handleReserve}
                  disabled={isReserving}
                  className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 px-8 rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {isReserving && <span className="animate-spin">⏳</span>}
                  Reserve Seats
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setShowCancelModal(true)}
                    disabled={isCancelling}
                    className="px-5 sm:px-6 py-3 border-2 border-gray-300 rounded-lg font-bold text-gray-900 hover:bg-gray-100 disabled:opacity-50 transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setShowBookModal(true)}
                    disabled={isConfirming}
                    className="flex-1 sm:flex-none bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-3 px-8 rounded-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 transition-all duration-200"
                  >
                    Confirm Booking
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
          message={`Book ${selectedSeats.length} seat${selectedSeats.length > 1 ? "s" : ""} (${selectedSeats.join(
            ", "
          )})${totalPrice > 0 ? ` for ₹${totalPrice}` : ""}? This can't be undone.`}
          confirmText="Book Now"
          cancelText="Go back"
          isLoading={isConfirming}
          onConfirm={handleConfirmBooking}
          onCancel={() => setShowBookModal(false)}
        />
      )}

      {toast && (
        <div className="fixed bottom-24 inset-x-4 sm:inset-x-auto sm:right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}

function cancelReservation(id: string, reservationId: string) {
  throw new Error("Function not implemented.");
}
