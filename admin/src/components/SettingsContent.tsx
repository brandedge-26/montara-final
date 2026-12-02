"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import localFont from "next/font/local";
import { useAdminAuth, type NotificationPrefs } from "./AdminAuthContext";
import { usePageHeader } from "./PageHeaderContext";
import { ApiRequestError } from "@/lib/api";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  );
}

function SystemIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.3 21.3 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 7 11 7a21.3 21.3 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      disabled={disabled}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
        checked ? "bg-[#225355]" : "bg-charcoal/15 dark:bg-ivory/15"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: SystemIcon },
];

const NOTIFICATION_PREFS: {
  key: keyof NotificationPrefs;
  label: string;
  description: string;
}[] = [
  { key: "order_placed", label: "New orders", description: "Get notified when a customer places an order." },
  { key: "order_cancelled", label: "Order cancellations", description: "Get notified when an order is cancelled." },
  { key: "user_joined", label: "New customers", description: "Get notified when someone creates an account." },
];

function initials(name: string) {
  return name.trim().slice(0, 2).toUpperCase();
}

export default function SettingsContent() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // next-themes only knows the real theme after mount (it reads
    // localStorage/media query client-side) — this avoids a hydration
    // mismatch, a legitimate external-system read, not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // AuthGuard (the layout wrapping every (dashboard) page) never renders
  // this page until `admin` is loaded, so it's safe to assume here.
  const { admin, updateProfile, updateNotificationPrefs, changePassword } = useAdminAuth();
  const [name, setName] = useState(admin?.name ?? "");
  const [profileError, setProfileError] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [notifError, setNotifError] = useState("");
  const [savingPref, setSavingPref] = useState<keyof NotificationPrefs | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileError("");

    if (!name.trim()) {
      setProfileError("Please enter a name.");
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateProfile(name.trim());
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } catch (err) {
      setProfileError(
        err instanceof ApiRequestError ? err.message : "Couldn't save your profile.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");

    if (![currentPassword, newPassword, confirmPassword].every((f) => f.trim())) {
      setPasswordError("Please fill in all fields.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords don't match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSaved(true);
      setTimeout(() => setPasswordSaved(false), 2000);
    } catch (err) {
      setPasswordError(
        err instanceof ApiRequestError ? err.message : "Couldn't update your password.",
      );
    } finally {
      setIsSavingPassword(false);
    }
  }

  async function toggleNotifPref(key: keyof NotificationPrefs) {
    setNotifError("");
    const current = admin?.notificationPrefs?.[key] ?? true;
    setSavingPref(key);
    try {
      await updateNotificationPrefs({ [key]: !current });
    } catch (err) {
      setNotifError(
        err instanceof ApiRequestError ? err.message : "Couldn't update that preference.",
      );
    } finally {
      setSavingPref(null);
    }
  }

  usePageHeader(
    "Settings",
    "Manage your account, appearance and notification preferences.",
  );

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Settings
        </h1>
        <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
          Manage your account, appearance and notification preferences.
        </p>
      </div>

      <div className="mt-8 flex max-w-2xl flex-col gap-6">
        {/* Profile */}
        <div className="rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            Profile
          </h2>
          <p className="mt-1 text-sm text-charcoal/50 dark:text-ivory/50">
            Your name shown across the admin panel. Your email can&apos;t be changed here.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#225355] text-base font-medium text-ivory">
                {initials(name || "A")}
              </span>
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name"
                  className="w-full rounded-xl border-2 border-charcoal/15 bg-background px-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
                />
                <div className="flex w-full items-center rounded-xl border-2 border-charcoal/10 bg-charcoal/[0.03] px-4 py-2.5 text-sm text-charcoal/60 dark:border-ivory/10 dark:bg-ivory/[0.03] dark:text-ivory/60">
                  {admin?.email}
                </div>
              </div>
            </div>

            {profileError && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {profileError}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="cursor-pointer rounded-xl bg-[#225355] px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-[#1a4042] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingProfile ? "Saving…" : "Save changes"}
              </button>
              {profileSaved && (
                <span className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
                  <CheckIcon />
                  Saved
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Password */}
        <div className="rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            Change password
          </h2>
          <p className="mt-1 text-sm text-charcoal/50 dark:text-ivory/50">
            Update the password used to sign in to this admin panel.
          </p>

          <form
            onSubmit={handleChangePassword}
            className="mt-5 flex flex-col gap-3"
          >
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="w-full rounded-xl border-2 border-charcoal/15 bg-background px-4 py-2.5 pr-11 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-charcoal/40 transition-colors hover:text-charcoal dark:text-ivory/40 dark:hover:text-ivory"
              >
                {showCurrent ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="w-full rounded-xl border-2 border-charcoal/15 bg-background px-4 py-2.5 pr-11 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-charcoal/40 transition-colors hover:text-charcoal dark:text-ivory/40 dark:hover:text-ivory"
                >
                  {showNew ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              <input
                type={showNew ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full rounded-xl border-2 border-charcoal/15 bg-background px-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
              />
            </div>

            {passwordError && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {passwordError}
              </p>
            )}

            <div className="mt-1 flex items-center gap-3">
              <button
                type="submit"
                disabled={isSavingPassword}
                className="cursor-pointer rounded-xl bg-[#225355] px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-[#1a4042] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingPassword ? "Updating…" : "Update password"}
              </button>
              {passwordSaved && (
                <span className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
                  <CheckIcon />
                  Password updated
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Appearance */}
        <div className="rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            Appearance
          </h2>
          <p className="mt-1 text-sm text-charcoal/50 dark:text-ivory/50">
            Choose how the admin panel looks on this device.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = mounted && theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 text-sm transition-colors ${
                    active
                      ? "border-[#225355] bg-[#225355]/5 text-[#225355] dark:border-[#4FB3AB] dark:bg-[#4FB3AB]/10 dark:text-[#4FB3AB]"
                      : "border-charcoal/15 text-charcoal/70 hover:border-charcoal/30 dark:border-ivory/15 dark:text-ivory/70 dark:hover:border-ivory/30"
                  }`}
                >
                  <Icon />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notification preferences */}
        <div className="rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            Notification preferences
          </h2>
          <p className="mt-1 text-sm text-charcoal/50 dark:text-ivory/50">
            Choose which events notify you in the Notifications page.
          </p>

          {notifError && (
            <p className="mt-3 text-sm text-red-600 dark:text-red-400">{notifError}</p>
          )}

          <div className="mt-5 flex flex-col divide-y divide-charcoal/5 dark:divide-ivory/5">
            {NOTIFICATION_PREFS.map((pref) => (
              <div
                key={pref.key}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-charcoal dark:text-ivory">
                    {pref.label}
                  </p>
                  <p className="mt-0.5 text-xs text-charcoal/50 dark:text-ivory/50">
                    {pref.description}
                  </p>
                </div>
                <Switch
                  checked={admin?.notificationPrefs?.[pref.key] ?? true}
                  onChange={() => toggleNotifPref(pref.key)}
                  label={pref.label}
                  disabled={savingPref === pref.key}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
