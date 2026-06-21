"use client";

import { useEffect, useRef, useState } from "react";

type TimerProps = {
  initialSeconds: number;
  onExpire?: () => void;
};

export default function Timer({ initialSeconds, onExpire }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    setTimeLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onExpireRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isExpired = timeLeft <= 0;
  const isLowTime = timeLeft > 0 && timeLeft < 60;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const getStyle = () => {
    if (isExpired) return "bg-red-600 text-white border-2 border-red-700";
    if (isLowTime) return "bg-yellow-500 text-white border-2 border-yellow-600 animate-pulse";
    return "bg-blue-600 text-white border-2 border-blue-700";
  };

  return (
    <div
      className={`text-base sm:text-2xl font-bold px-4 sm:px-6 py-2 sm:py-3 rounded-lg ${getStyle()} block sm:inline-block text-center shadow-lg w-full sm:w-auto`}
      role="timer"
      aria-live="polite"
    >
      {isExpired ? (
        <span>⏱️ Reservation Expired</span>
      ) : (
        <span>
          ⏱️ {minutes}:{seconds.toString().padStart(2, "0")} remaining to complete booking
        </span>
      )}
    </div>
  );
}