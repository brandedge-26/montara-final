"use client";

import Link from "next/link";
import localFont from "next/font/local";
import { useRouter } from "next/navigation";
import { useNotifications } from "./NotificationsContext";
import { useAdminAuth } from "./AdminAuthContext";
import { usePageHeaderValue } from "./PageHeaderContext";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function initials(name: string) {
  return name.trim().slice(0, 2).toUpperCase();
}

function NotificationBell() {
  const { unreadCount } = useNotifications();

  return (
    <Link
      href="/notifications"
      aria-label="Notifications"
      className="relative flex h-9 w-9 items-center justify-center rounded-full text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory"
    >
      <BellIcon />
      {unreadCount > 0 && (
        <span className="font-grotesque absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-medium text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );
}

function ProfileDropdown() {
  const { admin, logout } = useAdminAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  if (!admin) return null;

  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-label={admin.name}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#225355] text-xs font-medium text-ivory"
      >
        {initials(admin.name)}
      </button>

      <div className="invisible absolute top-full right-0 z-50 w-56 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
        <div className="font-grotesque overflow-hidden rounded-2xl border border-charcoal/10 bg-background p-2 shadow-lg dark:border-ivory/10">
          <div className="px-4 py-3">
            <p className="truncate text-sm font-medium text-charcoal dark:text-ivory">
              {admin.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-charcoal/50 dark:text-ivory/50">
              {admin.email}
            </p>
          </div>

          <div className="my-1 h-px bg-charcoal/10 dark:bg-ivory/10" />

          <button
            type="button"
            onClick={handleLogout}
            className="block w-full cursor-pointer rounded-xl px-4 py-2.5 text-left text-sm text-charcoal/70 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/70 dark:hover:bg-red-400/10 dark:hover:text-red-400"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TopBar() {
  const { title, subtitle } = usePageHeaderValue();

  return (
    <div className="hidden items-start justify-between gap-4 pt-[10px] lg:flex lg:px-8">
      <div>
        {title && (
          <h1
            className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
          >
            {title}
          </h1>
        )}
        {subtitle && (
          <p className="font-grotesque mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <NotificationBell />
        <ProfileDropdown />
      </div>
    </div>
  );
}
