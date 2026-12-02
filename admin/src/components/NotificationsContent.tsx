"use client";

import { useState } from "react";
import localFont from "next/font/local";
import Pagination from "./Pagination";
import ConfirmDialog from "./ConfirmDialog";
import { useNotifications } from "./NotificationsContext";
import { usePageHeader } from "./PageHeaderContext";
import type { AdminNotification, NotificationType } from "@/lib/notifications";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

const PAGE_SIZE = 8;

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 transition-transform duration-200 group-hover:rotate-180">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function XCircleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="m15 9-6 6M9 9l6 6" />
    </svg>
  );
}

function UserPlusIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="22" y1="11" x2="16" y2="11" />
    </svg>
  );
}

const TYPE_META: Record<
  NotificationType,
  { label: string; icon: () => React.JSX.Element; classes: string }
> = {
  order_placed: {
    label: "Order placed",
    icon: BagIcon,
    classes: "bg-green-50 text-green-700 dark:bg-green-400/10 dark:text-green-400",
  },
  order_cancelled: {
    label: "Order cancelled",
    icon: XCircleIcon,
    classes: "bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-400",
  },
  user_joined: {
    label: "New customer",
    icon: UserPlusIcon,
    classes: "bg-[#225355]/10 text-[#225355] dark:bg-[#4FB3AB]/10 dark:text-[#4FB3AB]",
  },
};

type ReadFilter = "all" | "unread" | "read";

const READ_OPTIONS: { value: ReadFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];

export default function NotificationsContent() {
  const { notifications, unreadCount, isLoading, toggleRead, deleteNotification } =
    useNotifications();
  const [query, setQuery] = useState("");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<AdminNotification | null>(null);

  const filtered = notifications.filter((n) => {
    if (readFilter === "unread" && n.read) return false;
    if (readFilter === "read" && !n.read) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 when the filters change, or clamp down if the result
  // set shrank below the current page — adjusted during render, not in an
  // effect, per React's "adjusting state when a prop changes" pattern.
  const filterKey = `${query}|${readFilter}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  } else if (page > totalPages) {
    setPage(totalPages);
  }

  function goToPage(next: number) {
    setPage(Math.min(Math.max(next, 1), totalPages));
  }

  function confirmDelete() {
    if (!confirmTarget) return;
    deleteNotification(confirmTarget._id);
    setConfirmTarget(null);
  }

  const selectedReadOption =
    READ_OPTIONS.find((o) => o.value === readFilter) ?? READ_OPTIONS[0];

  const subtitle = isLoading
    ? "Loading notifications…"
    : `${notifications.length} notifications · ${unreadCount} unread.`;
  usePageHeader("Notifications", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Notifications
        </h1>
        <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
          {subtitle}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-charcoal/40 dark:text-ivory/40">
            <SearchIcon />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notifications"
            className="w-full rounded-xl border-2 border-charcoal/15 bg-background py-2.5 pr-4 pl-10 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
          />
        </div>

        <div className="group relative w-full sm:w-44">
          <button
            type="button"
            aria-haspopup="listbox"
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-charcoal/15 bg-background px-3.5 py-2.5 text-sm font-medium text-charcoal/70 transition-colors hover:text-charcoal dark:border-ivory/15 dark:text-ivory/70 dark:hover:text-ivory"
          >
            <span>{selectedReadOption.label}</span>
            <ChevronDownIcon />
          </button>

          <div className="invisible absolute top-full right-0 left-0 z-50 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
            <ul
              role="listbox"
              className="overflow-hidden rounded-xl border border-charcoal/10 bg-background p-2 shadow-lg dark:border-ivory/10"
            >
              {READ_OPTIONS.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={option.value === readFilter}
                    onClick={() => setReadFilter(option.value)}
                    className={`flex w-full cursor-pointer items-center rounded-lg px-4 py-2 text-left text-sm transition-colors hover:bg-charcoal/5 dark:hover:bg-ivory/5 ${
                      option.value === readFilter
                        ? "font-medium text-[#225355] dark:text-[#4FB3AB]"
                        : "text-charcoal/70 dark:text-ivory/70"
                    }`}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
        <div className="flex flex-col divide-y divide-charcoal/5 dark:divide-ivory/5">
          {pageItems.map((n) => {
            const meta = TYPE_META[n.type];
            const Icon = meta.icon;
            return (
              <div
                key={n._id}
                role="button"
                tabIndex={0}
                onClick={() => toggleRead(n._id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") toggleRead(n._id);
                }}
                className={`flex cursor-pointer items-start gap-3 px-4 py-4 transition-colors sm:px-6 ${
                  n.read
                    ? "hover:bg-charcoal/[0.03] dark:hover:bg-ivory/[0.03]"
                    : "bg-[#225355]/[0.04] hover:bg-[#225355]/[0.07] dark:bg-[#4FB3AB]/[0.06] dark:hover:bg-[#4FB3AB]/10"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${meta.classes}`}
                >
                  <Icon />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!n.read && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#225355] dark:bg-[#4FB3AB]" />
                    )}
                    <p
                      className={`truncate text-sm ${
                        n.read
                          ? "text-charcoal/80 dark:text-ivory/80"
                          : "font-semibold text-charcoal dark:text-ivory"
                      }`}
                    >
                      {n.title}
                    </p>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-sm text-charcoal/60 dark:text-ivory/60">
                    {n.message}
                  </p>
                  <p className="mt-1 text-xs text-charcoal/40 dark:text-ivory/40">
                    {new Date(n.createdAt).toLocaleString(undefined, {
                      dateStyle: "short",
                      timeStyle: "short",
                      hour12: true,
                    })}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmTarget(n);
                  }}
                  aria-label={`Delete notification: ${n.title}`}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                >
                  <TrashIcon />
                </button>
              </div>
            );
          })}
          {!isLoading && pageItems.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
              No notifications found.
            </p>
          )}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          itemLabel="notifications"
          onPageChange={goToPage}
        />
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Delete this notification?"
        message={
          confirmTarget
            ? `"${confirmTarget.title}" will be permanently removed.`
            : ""
        }
        confirmLabel="Delete notification"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
