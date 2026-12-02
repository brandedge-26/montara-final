"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import localFont from "next/font/local";
import { useSidebar } from "./SidebarContext";

const COLLAPSED_STORAGE_KEY = "montara-admin-sidebar-collapsed";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

function DashboardIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="5" rx="2" />
      <rect x="13" y="12" width="8" height="9" rx="2" />
      <rect x="3" y="15" width="8" height="6" rx="2" />
    </svg>
  );
}

function ProductsIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 8 12 3 3 8l9 5 9-5Z" />
      <path d="M3 8v8l9 5 9-5V8" />
      <path d="M12 13v8" />
    </svg>
  );
}

function OrdersIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function CustomersIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ReviewsIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 2 3.09 6.26L21 9.27l-4.5 4.39L17.64 20 12 16.77 6.36 20l1.14-6.34L3 9.27l5.91-1.01L12 2Z" />
    </svg>
  );
}

function AnalyticsIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <rect x="7" y="12" width="3" height="6" rx="1" />
      <rect x="12.5" y="8" width="3" height="10" rx="1" />
      <rect x="18" y="5" width="3" height="13" rx="1" />
    </svg>
  );
}

function PromoIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41 11 3.83A2 2 0 0 0 9.59 3.24L4 3a1 1 0 0 0-1 1l.24 5.59a2 2 0 0 0 .59 1.41l9.58 9.58a2 2 0 0 0 2.83 0l4.35-4.35a2 2 0 0 0 0-2.82Z" />
      <circle cx="7.5" cy="7.5" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

function NotificationsIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function ChevronIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
    >
      <polyline points="15 6 9 12 15 18" />
    </svg>
  );
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function AddIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

const NAV_ITEMS = [
  { key: "dashboard", href: "/", label: "Dashboard", icon: DashboardIcon },
  { key: "orders", href: "/orders", label: "Orders", icon: OrdersIcon },
  {
    key: "products",
    href: "/products",
    label: "Products",
    icon: ProductsIcon,
    subItems: [
      { href: "/products/new", label: "Add Product", icon: AddIcon },
      { href: "/products", label: "All Products", icon: ListIcon },
    ],
  },
  { key: "customers", href: "/customers", label: "Customers", icon: CustomersIcon },
  { key: "reviews", href: "/reviews", label: "Reviews", icon: ReviewsIcon },
  { key: "analytics", href: "/analytics", label: "Analytics", icon: AnalyticsIcon },
  { key: "promo-codes", href: "/promo-codes", label: "Promo codes", icon: PromoIcon },
  { key: "notifications", href: "/notifications", label: "Notifications", icon: NotificationsIcon },
  { key: "settings", href: "/settings", label: "Settings", icon: SettingsIcon },
];

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    // Reads the viewport's current state on mount — unknowable during SSR,
    // so this is a legitimate external-system read, not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return isDesktop;
}

export default function Sidebar() {
  const pathname = usePathname();
  const { mobileOpen, setMobileOpen } = useSidebar();
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [flyoutPos, setFlyoutPos] = useState<{ top: number; left: number } | null>(null);
  const [tooltip, setTooltip] = useState<{ key: string; label: string; top: number; left: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const isDesktop = useIsDesktop();

  // Collapsing to icon-only only ever applies on desktop — on mobile the
  // drawer always renders fully expanded regardless of the stored desktop
  // preference.
  const iconOnly = collapsed && isDesktop;

  useEffect(() => {
    // Reads localStorage on mount — unknowable during SSR, so this is a
    // legitimate external-system read, not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const stored = window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
    if (stored === "1") setCollapsed(true);
  }, []);

  // Collapse the open flyout/sub-menu whenever icon-only mode toggles, or
  // auto-expand whichever parent nav item matches the new route — both
  // follow React's "adjust state during render" recipe instead of an effect.
  const [lastIconOnly, setLastIconOnly] = useState(iconOnly);
  if (iconOnly !== lastIconOnly) {
    setLastIconOnly(iconOnly);
    setExpanded(null);
    setFlyoutPos(null);
  }

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    const activeParent = NAV_ITEMS.find(
      (item) => item.subItems && isActive(item.href),
    );
    setExpanded(activeParent ? activeParent.key : null);
  }

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? "1" : "0");
      return next;
    });
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function showTooltip(e: React.MouseEvent<HTMLElement>, key: string, label: string) {
    if (!iconOnly) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({ key, label, top: rect.top + rect.height / 2, left: rect.right + 8 });
  }

  function hideTooltip() {
    setTooltip(null);
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-[35] cursor-default bg-charcoal/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`font-grotesque fixed top-[10px] left-[10px] z-40 flex h-[calc(100vh-20px)] w-64 shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-charcoal/10 bg-[#F5F5F5] transition-all duration-300 dark:border-ivory/10 dark:bg-charcoal lg:sticky lg:left-auto lg:z-auto lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-[calc(100%+10px)]"
        } ${iconOnly ? "lg:w-[76px]" : "lg:w-64"}`}
      >
        <div>
          <div
            className={`flex h-20 items-center justify-between border-b border-charcoal/10 px-5 dark:border-ivory/10 ${
              iconOnly ? "lg:justify-center lg:px-0" : ""
            }`}
          >
            <Link
              href="/"
              className={`${simpleMichael.className} text-xl text-charcoal dark:text-ivory`}
            >
              {iconOnly ? "M" : "Montara"}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="cursor-pointer rounded-full p-1.5 text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory lg:hidden"
            >
              <CloseIcon />
            </button>
          </div>

          <nav className="mt-4 flex flex-col gap-1 px-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              if (!item.subItems) {
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-label={item.label}
                    onMouseEnter={(e) => showTooltip(e, item.key, item.label)}
                    onMouseLeave={hideTooltip}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      iconOnly ? "lg:justify-center" : ""
                    } ${
                      active
                        ? "bg-[#225355] text-ivory"
                        : "text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/70 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                    }`}
                  >
                    <Icon />
                    {!iconOnly && <span>{item.label}</span>}
                  </Link>
                );
              }

              const isOpen = expanded === item.key;

              if (iconOnly) {
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-label={item.label}
                    onMouseEnter={(e) => showTooltip(e, item.key, item.label)}
                    onMouseLeave={hideTooltip}
                    onClick={(e) => {
                      hideTooltip();
                      if (expanded === item.key) {
                        setExpanded(null);
                        setFlyoutPos(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      setFlyoutPos({ top: rect.top, left: rect.right + 8 });
                      setExpanded(item.key);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-center rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      isOpen || active
                        ? "bg-[#225355] text-ivory"
                        : "text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/70 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                    }`}
                  >
                    <Icon />
                  </button>
                );
              }

              return (
                <div key={item.key}>
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => (prev === item.key ? null : item.key))
                    }
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                      isOpen || active
                        ? "bg-[#225355] text-ivory"
                        : "text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/70 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                    }`}
                  >
                    <Icon />
                    <span className="flex-1">{item.label}</span>
                    <ChevronDownIcon open={isOpen} />
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-col gap-1 py-1 pl-7">
                        {item.subItems.map((sub) => {
                          const SubIcon = sub.icon;
                          const subActive = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                                subActive
                                  ? "text-[#225355] dark:text-[#4FB3AB]"
                                  : "text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                              }`}
                            >
                              <SubIcon />
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="hidden flex-col gap-1 border-t border-charcoal/10 px-3 py-4 lg:flex dark:border-ivory/10">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-charcoal/70 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/70 dark:hover:bg-ivory/5 dark:hover:text-ivory ${
              iconOnly ? "lg:justify-center" : ""
            }`}
          >
            <ChevronIcon collapsed={collapsed} />
            {!iconOnly && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {mounted &&
        iconOnly &&
        expanded &&
        flyoutPos &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="Close"
              tabIndex={-1}
              onClick={() => {
                setExpanded(null);
                setFlyoutPos(null);
              }}
              className="fixed inset-0 z-40 cursor-default"
            />
            <div
              className="font-grotesque fixed z-50 w-44 overflow-hidden rounded-2xl border border-charcoal/10 bg-[#F5F5F5] py-2 shadow-[0_20px_60px_rgba(38,34,32,0.18)] dark:border-ivory/10 dark:bg-charcoal"
              style={{ top: flyoutPos.top, left: flyoutPos.left }}
            >
              {NAV_ITEMS.filter((item) => item.key === expanded).map((item) =>
                item.subItems?.map((sub) => {
                  const SubIcon = sub.icon;
                  const subActive = pathname === sub.href;
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={`mx-2 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                        subActive
                          ? "text-[#225355] dark:text-[#4FB3AB]"
                          : "text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/70 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      }`}
                    >
                      <SubIcon />
                      {sub.label}
                    </Link>
                  );
                }),
              )}
            </div>
          </>,
          document.body,
        )}

      {mounted &&
        iconOnly &&
        tooltip &&
        expanded !== tooltip.key &&
        createPortal(
          <div
            role="tooltip"
            className="font-grotesque pointer-events-none fixed z-50 -translate-y-1/2 rounded-lg bg-charcoal px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-ivory shadow-lg dark:bg-ivory dark:text-charcoal"
            style={{ top: tooltip.top, left: tooltip.left }}
          >
            {tooltip.label}
          </div>,
          document.body,
        )}
    </>
  );
}
