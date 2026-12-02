"use client";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-hidden={!open}
        tabIndex={-1}
        onClick={onCancel}
        className={`fixed inset-0 z-[60] cursor-default bg-charcoal/50 backdrop-blur-sm transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <div
          className={`font-grotesque w-full max-w-sm rounded-2xl border border-charcoal/10 bg-background p-6 shadow-xl transition-transform duration-200 dark:border-ivory/10 ${
            open ? "scale-100" : "scale-95"
          }`}
        >
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            {title}
          </h2>
          <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
            {message}
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer rounded-xl border-2 border-charcoal/15 px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-charcoal/5 dark:border-ivory/15 dark:text-ivory dark:hover:bg-ivory/5"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
