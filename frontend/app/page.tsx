

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getEvents } from "@/src/api/booking.api";
import LoadingSpinner from "@/src/components/LoadingSpinner";
import Toast, { ToastProps } from "@/src/components/Toast";

export default function Home() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastProps | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await getEvents();
      setEvents(data || []);
    } catch (error: any) {
      setToast({
        message: error.message || "Failed to load events",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-[var(--color-curtain)] p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10 sm:mb-14">
          <p className="font-[family-name:var(--font-mono)] text-[11px] sm:text-xs tracking-[0.25em] text-[var(--color-gold)] uppercase mb-3">
            Now showing · {events.length} event{events.length === 1 ? "" : "s"}
          </p>
          <h1 className="font-[family-name:var(--font-display)] font-normal text-5xl sm:text-6xl lg:text-7xl tracking-wide text-[var(--color-paper)] leading-[0.95] mb-3">
            Tonight&rsquo;s lineup
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-ink-muted)]">
            Pick a show, grab your seats, lock them in before the clock runs out.
          </p>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-[var(--color-curtain-line)] rounded-2xl">
            <p className="text-xl font-semibold text-[var(--color-paper)] mb-1">
              Nothing on the marquee right now.
            </p>
            <p className="text-[var(--color-ink-muted)]">
              Check back soon — new shows are added often.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {events.map((event, i) => (
              <Link href={`/event/${event._id}`} key={event._id} className="group">
                <div
                  className="h-full bg-[var(--color-curtain-raised)] rounded-2xl overflow-hidden border border-[var(--color-curtain-line)] transition-all duration-300 transform hover:-translate-y-1.5 hover:border-[var(--color-gold-dim)] hover:shadow-[0_20px_40px_-18px_rgba(244,185,66,0.28)] animate-rise-in"
                  style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                >
                  {/* Film-perforation strip */}
                  <div className="perforation" />

                  {/* Event Art */}
                  <div className="h-36 sm:h-40 flex items-center justify-center relative overflow-hidden border-b border-dashed border-[var(--color-curtain-line)] bg-[radial-gradient(circle_at_30%_20%,rgba(244,185,66,0.16),transparent_60%),linear-gradient(160deg,#241f44,#150f2a)]">
                    <span className="text-6xl sm:text-7xl group-hover:scale-110 transition-transform duration-300">
                      🎭
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="p-5 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-bold text-[var(--color-paper)] mb-3 sm:mb-4 leading-snug group-hover:text-[var(--color-gold)] transition-colors">
                      {event.name}
                    </h2>

                    <div className="space-y-2 sm:space-y-2.5 mb-5 sm:mb-6">
                      <div className="flex items-center gap-3 text-[var(--color-ink-muted)]">
                        <span className="text-base flex-shrink-0">📍</span>
                        <span className="font-medium text-sm">{event.venue}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[var(--color-ink-muted)]">
                        <span className="text-base flex-shrink-0">📅</span>
                        <span className="font-medium text-sm">
                          {formatDate(event.dateTime)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[var(--color-ink-muted)]">
                        <span className="text-base flex-shrink-0">💺</span>
                        <span className="font-medium text-sm">
                          {event.totalSeats} seats
                        </span>
                      </div>
                    </div>

                    <button className="w-full bg-transparent text-[var(--color-gold)] font-bold text-sm py-2.5 px-4 rounded-lg border-[1.5px] border-[var(--color-gold-dim)] group-hover:bg-[var(--color-gold)] group-hover:text-[var(--color-curtain)] group-hover:border-[var(--color-gold)] transition-all duration-200 flex items-center justify-center gap-2">
                      View Seats
                      <span className="transition-transform group-hover:translate-x-0.5">→</span>
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}