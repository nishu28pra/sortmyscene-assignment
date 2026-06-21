"use client";

import { useEffect, useState } from "react";

export type ToastProps = {
  message: string;
  type: "success" | "error" | "warning" | "info";
  duration?: number;
  onClose?: () => void;
};

export default function Toast({ message, type, duration = 4000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  const styles = {
    success: "bg-green-600 border-l-4 border-green-700",
    error: "bg-red-600 border-l-4 border-red-700",
    warning: "bg-yellow-600 border-l-4 border-yellow-700",
    info: "bg-blue-600 border-l-4 border-blue-700",
  };

  const icons = {
    success: "✓",
    error: "✕",
    warning: "⚠",
    info: "ℹ",
  };

  return (
    <div
      role="status"
      className={`${styles[type]} text-white px-4 sm:px-6 py-3 sm:py-4 rounded-lg shadow-2xl flex items-center justify-between gap-3 sm:gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300 w-full sm:max-w-sm`}
    >
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <span className="text-lg sm:text-xl font-bold flex-shrink-0">{icons[type]}</span>
        <span className="font-semibold text-sm sm:text-base break-words">{message}</span>
      </div>
      <button
        onClick={() => setIsVisible(false)}
        aria-label="Dismiss"
        className="font-bold hover:opacity-75 transition-opacity flex-shrink-0 text-lg"
      >
        ×
      </button>
    </div>
  );
}