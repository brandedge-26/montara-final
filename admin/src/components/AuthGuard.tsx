"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "./AdminAuthContext";

// Gates every route under the (dashboard) group — redirects to /login
// whenever there's no valid admin session. /login itself lives outside
// this group so it never gets caught in the redirect loop.
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { admin, isLoading } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !admin) {
      router.replace("/login");
    }
  }, [isLoading, admin, router]);

  if (isLoading || !admin) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <span className="font-grotesque text-sm text-charcoal/50 dark:text-ivory/50">
          Loading…
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
