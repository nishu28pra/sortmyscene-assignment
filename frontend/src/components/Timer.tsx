

"use client";

import { useEffect, useRef, useState } from "react";

type TimerProps = {
  initialSeconds: number;
  onExpire: () => void;
};

export default function Timer({ initialSeconds, onExpire }: TimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    setSecondsLeft(initialSeconds);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onExpireRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSeconds]);

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");
  const urgent = secondsLeft <= 60;

  return (
    <div
      className={`inline-flex items-center gap-2.5 bg-[var(--color-curtain-raised)] border rounded-full pl-3 pr-4 py-2 ${
        urgent
          ? "border-[var(--color-coral)] text-[var(--color-coral)] animate-urgent-pulse"
          : "border-[var(--color-curtain-line)] text-[var(--color-paper)]"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          urgent ? "bg-[var(--color-coral)]" : "bg-[var(--color-emerald)]"
        }`}
      />
      <span className="font-[family-name:var(--font-mono)] text-sm font-semibold tabular-nums">
        {minutes}:{seconds}
      </span>
      <span className="text-xs text-[var(--color-ink-muted)] font-medium">
        {urgent ? "hurry — seats held" : "seats held for you"}
      </span>
    </div>
  );
}