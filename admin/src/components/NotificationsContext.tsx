"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";
import type { AdminNotification } from "@/lib/notifications";

// Plain polling, not websockets — refetches on an interval so new orders
// (or cancellations, or signups) show up without a manual page reload.
const POLL_INTERVAL_MS = 20000;

type NotificationsContextValue = {
  notifications: AdminNotification[];
  unreadCount: number;
  isLoading: boolean;
  toggleRead: (id: string) => void;
  deleteNotification: (id: string) => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(
  null,
);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = useCallback(() => {
    return api
      .get<{ notifications: AdminNotification[] }>("/admin/notifications")
      .then((data) => setNotifications(data.notifications))
      .catch(() => {
        // Quiet failure — a missed background refresh isn't worth a toast,
        // the next poll will try again.
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchNotifications().finally(() => {
      if (!cancelled) setIsLoading(false);
    });
    const interval = setInterval(fetchNotifications, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [fetchNotifications]);

  const toggleRead = useCallback((id: string) => {
    api
      .patch<{ notification: AdminNotification }>(
        `/admin/notifications/${id}/toggle-read`,
      )
      .then((data) => {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? data.notification : n)),
        );
      })
      .catch(() => {});
  }, []);

  const deleteNotification = useCallback((id: string) => {
    api
      .delete(`/admin/notifications/${id}`)
      .then(() => {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
      })
      .catch(() => {});
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo(
    () => ({ notifications, unreadCount, isLoading, toggleRead, deleteNotification }),
    [notifications, unreadCount, isLoading, toggleRead, deleteNotification],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used within a NotificationsProvider",
    );
  }
  return ctx;
}
