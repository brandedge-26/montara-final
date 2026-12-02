"use client";

import { useApp } from "@/lib/state/AppContext";

export function Toast() {
  const { toastText } = useApp();
  return (
    <div id="toast" className={`toast ${toastText ? "show" : ""}`} role="status" aria-live="polite">
      {toastText}
    </div>
  );
}
