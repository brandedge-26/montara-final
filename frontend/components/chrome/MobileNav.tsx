"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { Icon } from "../Icons";

export function MobileNav() {
  const { t, bagCount, openOverlay } = useApp();
  const pathname = usePathname();

  const items: [string, string, string][] = [
    ["/", "home", t("首頁", "Home", "ホーム", "홈")],
    ["/shop", "grid", t("選購", "Shop", "ショップ", "쇼핑")],
    ["search", "search", t("搜尋", "Search", "検索", "검색")],
    ["/saved", "heart", t("收藏", "Saved", "保存", "저장")],
    ["bag", "bag", t("購物袋", "Bag", "バッグ", "백")],
  ];

  return (
    <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">
      {items.map(([url, icon, label]) =>
        url.startsWith("/") ? (
          <Link key={url} href={url} className={pathname === url ? "active" : ""}>
            <Icon id={icon} />
            <span>{label}</span>
          </Link>
        ) : (
          <button key={url} type="button" onClick={() => openOverlay(url as "search" | "bag")}>
            <Icon id={icon} />
            <span>{label}</span>
            {url === "bag" && <b>{bagCount}</b>}
          </button>
        ),
      )}
    </nav>
  );
}
