"use client";

import Link from "next/link";
import localFont from "next/font/local";
import { useSidebar } from "./SidebarContext";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

export default function MobileHeader() {
  const { setMobileOpen } = useSidebar();

  return (
    <header className="font-grotesque sticky top-[10px] z-30 mx-[10px] mt-[10px] flex h-14 items-center justify-between rounded-2xl border border-charcoal/10 bg-[#F5F5F5] px-4 dark:border-ivory/10 dark:bg-charcoal lg:hidden">
      <Link
        href="/"
        className={`${simpleMichael.className} text-lg text-charcoal dark:text-ivory`}
      >
        Montara
      </Link>

      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        className="flex cursor-pointer items-center justify-center rounded-full p-2 text-charcoal/70 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/70 dark:hover:bg-ivory/5 dark:hover:text-ivory"
      >
        <MenuIcon />
      </button>
    </header>
  );
}
