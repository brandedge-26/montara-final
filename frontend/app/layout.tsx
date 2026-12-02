import type { Metadata } from "next";
import { AppProvider } from "@/lib/state/AppContext";
import { AuthProvider } from "@/lib/state/AuthContext";
import { WishlistProvider } from "@/lib/state/WishlistContext";
import { IconSprite } from "@/components/Icons";
import { HeaderNav } from "@/components/chrome/HeaderNav";
import { Footer } from "@/components/chrome/Footer";
import { MobileNav } from "@/components/chrome/MobileNav";
import { SelectionDock } from "@/components/chrome/SelectionDock";
import { Overlay } from "@/components/chrome/Overlay";
import { Toast } from "@/components/chrome/Toast";
import { PageProgress } from "@/components/chrome/PageProgress";
import { DocumentMeta } from "@/components/chrome/DocumentMeta";
import "./globals.css";

// The whole app is client-rendered on top of Next for routing/build tooling
// — auth, cart, wishlist and reviews all fetch from the Express API in the
// browser (see lib/api.ts) rather than through Next's own server-side
// session/cache primitives. That's incompatible with Cache Components'
// non-empty-static-shell check for routes with no generateStaticParams
// (e.g. /account/orders/[id]), so it's disabled here for the whole tree —
// see https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant
export const instant = false;

export const metadata: Metadata = {
  title: "MONTARA™ — A House of Wellness & Living",
  description:
    "探索 MONTARA 的身體護理、居家、餐桌、女士包袋、喜來芝、蜂蜜與專業空間系列。私人產品體驗預覽。",
  robots: { index: false, follow: false },
  icons: { icon: "/assets/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" translate="no">
      <head>
        {/* The site has its own zh/en/ja/ko switcher (see LocalePanel) —
            browser/extension auto-translate rewrites the DOM before React
            hydrates and causes a hydration mismatch, so opt out of it. */}
        <meta name="google" content="notranslate" />
        <link rel="preload" as="font" href="/assets/editorial-serif.otf" type="font/otf" crossOrigin="anonymous" />
        <link rel="preload" as="image" href="/assets/house-architecture.webp" />
        <link rel="stylesheet" href="/assets/experience.css" />
        <link rel="stylesheet" href="/assets/house-experience.css" />
        <link rel="stylesheet" href="/assets/refinement.css" />
        <link rel="stylesheet" href="/assets/gallery.css" />
      </head>
      <body>
        <AuthProvider>
          <AppProvider>
            <WishlistProvider>
              <DocumentMeta />
              <a className="skip-link" href="#main">
                Skip to content
              </a>
              <IconSprite />
              <HeaderNav />
              <main id="main" tabIndex={-1}>
                {children}
              </main>
              <Footer />
              <MobileNav />
              <SelectionDock />
              <Overlay />
              <Toast />
              <PageProgress />
              <noscript>
                <p style={{ padding: "120px 30px" }}>
                  MONTARA — Please enable JavaScript to explore the interactive mineral collection.
                </p>
              </noscript>
            </WishlistProvider>
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
