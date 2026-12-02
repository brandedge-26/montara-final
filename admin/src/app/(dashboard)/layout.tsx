import Sidebar from "@/components/Sidebar";
import MobileHeader from "@/components/MobileHeader";
import TopBar from "@/components/TopBar";
import { SidebarProvider } from "@/components/SidebarContext";
import { NotificationsProvider } from "@/components/NotificationsContext";
import { PageHeaderProvider } from "@/components/PageHeaderContext";
import AuthGuard from "@/components/AuthGuard";

// Everything under this group requires a logged-in admin — /login lives
// outside it so it never gets wrapped in the sidebar/topbar chrome or the
// guard's redirect loop.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <NotificationsProvider>
        <SidebarProvider>
          <PageHeaderProvider>
            <Sidebar />
            <MobileHeader />
            <main className="flex-1 overflow-y-auto">
              <TopBar />
              {children}
            </main>
          </PageHeaderProvider>
        </SidebarProvider>
      </NotificationsProvider>
    </AuthGuard>
  );
}
