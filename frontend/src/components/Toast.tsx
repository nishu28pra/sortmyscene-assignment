"use client";

import { useEffect } from "react";

export type ToastType = "success" | "error" | "info" | "warning";

export type ToastProps = {
  message: string;
  type?: ToastType;
  onClose?: () => void;
};

const ACCENTS: Record<ToastType, { border: string; icon: string }> = {
  success: { border: "var(--color-emerald)", icon: "✓" },
  error: { border: "var(--color-coral)", icon: "✕" },
  warning: { border: "var(--color-gold)", icon: "!" },
  info: { border: "var(--color-violet)", icon: "i" },
};

export default function Toast({ message, type = "info", onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onClose?.(), 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const accent = ACCENTS[type];

  return (
    <div
      role="status"
      className="animate-rise-in flex items-start gap-3 bg-[var(--color-curtain-raised)] border border-[var(--color-curtain-line)] rounded-xl shadow-[0_16px_40px_-14px_rgba(0,0,0,0.6)] px-4 py-3.5 pr-3 max-w-sm"
      style={{ borderLeft: `4px solid ${accent.border}` }}
    >
      <span
        className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold mt-0.5"
        style={{ background: accent.border, color: "var(--color-curtain)" }}
      >
        {accent.icon}
      </span>
      <p className="text-sm font-semibold text-[var(--color-paper)] leading-snug flex-1">
        {message}
      </p>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Dismiss"
          className="flex-shrink-0 text-[var(--color-ink-muted)] hover:text-[var(--color-paper)] transition-colors text-lg leading-none px-1"
        >
          ×
        </button>
      )}
    </div>
  );
}