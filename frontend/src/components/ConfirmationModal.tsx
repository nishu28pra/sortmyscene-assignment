



"use client";

type ConfirmationModalProps = {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  /** Optional structured rows shown above the dashed tear line, e.g. event / seats / total */
  rows?: { label: string; value: string }[];
  /** "default" = neutral gold confirm. "danger" = coral confirm, for destructive actions. */
  tone?: "default" | "danger";
};

export default function ConfirmationModal({
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  isLoading = false,
  rows,
  tone = "default",
}: ConfirmationModalProps) {
  const confirmColor =
    tone === "danger" ? "var(--color-coral)" : "var(--color-gold)";

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmation-title"
    >
      <div className="w-full max-w-md bg-[var(--color-curtain-raised)] border border-[var(--color-curtain-line)] rounded-2xl shadow-2xl overflow-hidden animate-rise-in">
        <div className="px-6 sm:px-7 pt-6 sm:pt-7 pb-5">
          <h2
            id="confirmation-title"
            className="font-[family-name:var(--font-display)] font-normal text-3xl tracking-wide text-[var(--color-paper)] mb-2"
          >
            {title}
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">{message}</p>
        </div>

        {/* Ticket tear line with punched notches */}
        <div className="relative border-t-2 border-dashed border-[var(--color-curtain-line)] mx-0">
          <div className="ticket-notch -left-2.5 -top-2.5" />
          <div className="ticket-notch -right-2.5 -top-2.5" />
        </div>

        <div className="px-6 sm:px-7 py-5 sm:py-6">
          {rows && rows.length > 0 && (
            <div className="space-y-2.5 mb-5">
              {rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between text-sm">
                  <span className="text-[var(--color-ink-muted)]">{row.label}</span>
                  <span className="font-[family-name:var(--font-mono)] font-semibold text-[var(--color-paper)]">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-3">
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 px-5 py-3 border-[1.5px] border-[var(--color-curtain-line)] rounded-lg font-bold text-sm text-[var(--color-paper)] hover:border-[var(--color-ink-muted)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              style={{ background: confirmColor }}
              className="flex-1 px-5 py-3 text-[var(--color-curtain)] rounded-lg font-bold text-sm disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
            >
              {isLoading && (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[var(--color-curtain)] border-t-transparent animate-spin" />
              )}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}