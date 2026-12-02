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

export type NotificationPrefs = {
  order_placed: boolean;
  order_cancelled: boolean;
  user_joined: boolean;
};

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  notificationPrefs?: NotificationPrefs;
};

type AdminAuthContextValue = {
  admin: AdminUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (name: string) => Promise<void>;
  updateNotificationPrefs: (prefs: Partial<NotificationPrefs>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, ask the backend if the httpOnly admin cookies still
  // represent a valid session — there's no other way to know from the client.
  useEffect(() => {
    let cancelled = false;
    api
      .get<{ admin: AdminUser }>("/admin/me")
      .then((data) => {
        if (!cancelled) setAdmin(data.admin);
      })
      .catch(() => {
        if (!cancelled) setAdmin(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api.post<{ admin: AdminUser }>("/admin/login", {
      email,
      password,
    });
    setAdmin(data.admin);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/admin/logout");
    } finally {
      setAdmin(null);
    }
  }, []);

  const updateProfile = useCallback(async (name: string) => {
    const data = await api.patch<{ admin: AdminUser }>("/admin/me", { name });
    setAdmin(data.admin);
  }, []);

  const updateNotificationPrefs = useCallback(
    async (prefs: Partial<NotificationPrefs>) => {
      const data = await api.patch<{ admin: AdminUser }>(
        "/admin/me/notification-prefs",
        prefs,
      );
      setAdmin(data.admin);
    },
    [],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      await api.patch("/admin/me/password", { currentPassword, newPassword });
    },
    [],
  );

  const value = useMemo(
    () => ({
      admin,
      isLoading,
      login,
      logout,
      updateProfile,
      updateNotificationPrefs,
      changePassword,
    }),
    [admin, isLoading, login, logout, updateProfile, updateNotificationPrefs, changePassword],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return ctx;
}
