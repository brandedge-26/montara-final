"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { Icon } from "../../Icons";

export function MenuPanel() {
  const { t, closeOverlay, openOverlay } = useApp();
  const { user } = useAuth();

  const links: [string, string][] = [
    ["/shop", t("礦物系列", "The collection")],
    ["/wellness", t("礦物儀式", "Wellness")],
    ["/ritual-finder", t("尋找我的儀式", "Find my ritual")],
    ["/mineral-lab", t("3D 礦物研究", "The mineral lab")],
    ["/journal", t("礦物生活誌", "The journal")],
    ["/business", t("專業合作", "Professional")],
    user
      ? ["/account", t("我的 MONTARA", "My MONTARA")]
      : ["/login", t("登入 / 建立帳號", "Log in / Sign up")],
  ];

  return (
    <>
      <p className="eyebrow">THE HOUSE OF MONTARA</p>
      <nav className="mobile-menu-links">
        {links.map(([url, label], i) => (
          <Link key={url} href={url} onClick={closeOverlay}>
            <small>{String(i + 1).padStart(2, "0")}</small>
            <span>{label}</span>
            <Icon id="arrow" />
          </Link>
        ))}
      </nav>
      <button type="button" className="text-link" onClick={() => openOverlay("locale")}>
        {t("語言與地區", "Language & market")}
        <Icon id="arrow" />
      </button>
    </>
  );
}
