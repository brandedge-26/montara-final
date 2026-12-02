"use client";

import { useState } from "react";
import type { AdminPromoCode, PromoType, PromoStatus } from "@/lib/promoCodes";
import { toDateInputValue } from "@/lib/promoCodes";
import { PROMO_STATUSES } from "@/lib/promoStatus";

export type PromoCodeFormData = {
  code: string;
  type: PromoType;
  value: number;
  status: PromoStatus;
  usageLimit: number | null;
  expiresAt: string; // "YYYY-MM-DD"
};

type FormState = {
  code: string;
  type: PromoType;
  value: string;
  usageLimit: string;
  expiresAt: string;
  status: PromoStatus;
};

const EMPTY_FORM: FormState = {
  code: "",
  type: "Percentage",
  value: "",
  usageLimit: "",
  expiresAt: "",
  status: "Active",
};

const inputClass =
  "w-full rounded-xl border-2 border-charcoal/15 bg-background px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:bg-transparent dark:text-ivory dark:placeholder:text-ivory/40";

export default function PromoCodeModal({
  open,
  promo,
  onSave,
  onCancel,
}: {
  open: boolean;
  promo: AdminPromoCode | null;
  onSave: (data: PromoCodeFormData) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Load the clicked promo's values (or reset to blank for "create") the
  // moment the modal is opened for a different target — adjusted during
  // render, not in an effect.
  const loadKey = open ? (promo?._id ?? "new") : null;
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (loadKey !== null && loadKey !== loadedFor) {
    setLoadedFor(loadKey);
    setForm(
      promo
        ? {
            code: promo.code,
            type: promo.type,
            value: String(promo.value),
            usageLimit: promo.usageLimit ? String(promo.usageLimit) : "",
            expiresAt: toDateInputValue(promo.expiresAt),
            status: promo.status,
          }
        : EMPTY_FORM,
    );
    setError("");
  }

  async function handleSave() {
    const code = form.code.trim().toUpperCase();
    const value = Number(form.value);

    if (!code) {
      setError("Please enter a code.");
      return;
    }
    if (!form.value.trim() || Number.isNaN(value) || value <= 0) {
      setError("Please enter a valid value.");
      return;
    }
    if (form.type === "Percentage" && value > 100) {
      setError("A percentage discount can't exceed 100.");
      return;
    }
    if (!form.expiresAt.trim()) {
      setError("Please enter an expiry date.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      await onSave({
        code,
        type: form.type,
        value,
        status: form.status,
        usageLimit: form.usageLimit.trim() ? Number(form.usageLimit) : null,
        expiresAt: form.expiresAt,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save this promo code.");
    } finally {
      setIsSaving(false);
    }
  }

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
          className={`font-grotesque w-full max-w-md rounded-2xl border border-charcoal/10 bg-background p-6 shadow-xl transition-transform duration-200 dark:border-ivory/10 ${
            open ? "scale-100" : "scale-95"
          }`}
        >
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            {promo ? "Edit promo code" : "Add promo code"}
          </h2>

          <div className="mt-4 flex flex-col gap-3">
            <input
              type="text"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="Code, e.g. WELCOME10"
              className={inputClass}
            />

            <div className="flex gap-2">
              {(["Percentage", "Fixed amount"] as PromoType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type }))}
                  className={`flex-1 cursor-pointer rounded-xl border-2 px-3 py-2 text-sm transition-colors ${
                    form.type === type
                      ? "border-[#225355] bg-[#225355] text-ivory"
                      : "border-charcoal/15 text-charcoal/70 hover:border-charcoal/30 dark:border-ivory/15 dark:text-ivory/70"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="0"
                value={form.value}
                onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
                placeholder={form.type === "Percentage" ? "Value, e.g. 15" : "Value, e.g. 100"}
                className={inputClass}
              />
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as PromoStatus }))}
                className={`${inputClass} cursor-pointer`}
              >
                {PROMO_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={form.usageLimit}
                onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))}
                placeholder="Usage limit (optional)"
                className={inputClass}
              />
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                className={`${inputClass} cursor-pointer`}
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
          </div>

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
              onClick={handleSave}
              disabled={isSaving}
              className="cursor-pointer rounded-xl bg-[#225355] px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-[#1a4042] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving…" : promo ? "Save changes" : "Create code"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
