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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 sm:mb-3">
            Events
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Browse and book tickets for upcoming events
          </p>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-gray-500">No events available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {events.map((event) => (
              <Link href={`/event/${event._id}`} key={event._id}>
                <div className="group h-full bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden border border-gray-100">
                  {/* Event Image */}
                  <div className="h-40 sm:h-48 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 flex items-center justify-center relative overflow-hidden">
                    <span className="text-6xl sm:text-7xl group-hover:scale-110 transition-transform duration-300">
                      🎭
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="p-5 sm:p-6">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4 group-hover:text-blue-600 transition-colors">
                      {event.name}
                    </h2>

                    <div className="space-y-2 sm:space-y-3 mb-5 sm:mb-6">
                      <div className="flex items-center gap-3 text-gray-700">
                        <span className="text-lg sm:text-xl flex-shrink-0">📍</span>
                        <span className="font-medium text-sm sm:text-base">{event.venue}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700">
                        <span className="text-lg sm:text-xl flex-shrink-0">📅</span>
                        <span className="font-medium text-sm sm:text-base">
                          {formatDate(event.dateTime)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700">
                        <span className="text-lg sm:text-xl flex-shrink-0">💺</span>
                        <span className="font-medium text-sm sm:text-base">
                          {event.totalSeats} seats
                        </span>
                      </div>
                    </div>

                    <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2">
                      View Seats
                      <span>→</span>
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Toast — full width with margins on mobile, anchored bottom-right on larger screens */}
      {toast && (
        <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-4 z-50">
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}