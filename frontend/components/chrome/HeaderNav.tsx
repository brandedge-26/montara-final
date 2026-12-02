"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { collections, collectionPath, sectors } from "@/lib/data/products";
import { Icon } from "../Icons";

function Wordmark() {
  return (
    <>
      <span className="wordmark-text">
        MONTARA<sup>™</sup>
      </span>
      <small>HIMALAYAN MINERAL WELLNESS</small>
    </>
  );
}

type MegaId = "shop" | "wellness" | "discover" | "business" | "";

export function HeaderNav() {
  const { lang, currency, bagCount, t, l, openOverlay } = useApp();
  const { user } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<MegaId>("");

  // Close the mega menu whenever the route changes, following React's
  // "adjust state during render" recipe instead of an effect.
  const [megaPathname, setMegaPathname] = useState(pathname);
  if (pathname !== megaPathname) {
    setMegaPathname(pathname);
    setActiveMega("");
  }

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setScrolled(window.scrollY > 80);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";
  const navItems: [MegaId, string][] = [
    ["shop", t("選購", "Shop", "ショップ", "쇼핑")],
    ["wellness", t("礦物儀式", "Wellness", "ウェルネス", "웰니스")],
    ["discover", t("探索", "Discover", "ディスカバー", "디스커버")],
    ["business", t("專業合作", "Business", "ビジネス", "비즈니스")],
  ];

  const megaData: Record<string, { title: string; links: [string, string][]; extra: [string, string][]; image: string }> = {
    shop: {
      title: t("選擇你的元素。", "Choose your element."),
      links: collections.map((c): [string, string] => [collectionPath(c.id), l(c)]),
      extra: [
        ["/shop", t("探索全部 70 款物件", "Explore all 70 objects")],
        ["/gifts", t("送一份從容", "A considered gift")],
      ],
      image: "body-polish",
    },
    wellness: {
      title: t("為日常，留一點從容。", "Make room for a ritual."),
      links: [
        ["/wellness", t("礦物生活", "Mineral living")],
        ["/ritual-finder", t("尋找我的儀式", "Find my ritual")],
        ["/ritual-builder", t("打造我的儀式", "Build your ritual")],
        ["/mineral-lab", t("探索 3D 礦物", "Explore the mineral in 3D")],
      ],
      extra: [["/tv", "MONTARA TV"]],
      image: "spa-stone-set",
    },
    discover: {
      title: t("源自大地，走進日常。", "From earth. To everyday."),
      links: [
        ["/story", t("MONTARA 的故事", "The MONTARA story")],
        ["/journal", t("礦物生活誌", "The journal")],
        ["/support/care", t("天然礦物養護", "Mineral care")],
        ["/support/faq", t("常見問題", "Common questions")],
      ],
      extra: [["/mineral-lab", t("材質研究", "A study in material")]],
      image: "ivory-candle",
    },
    business: {
      title: t("讓想法，成為空間。", "An idea. A whole space."),
      links: sectors.map((s): [string, string] => [
        s.id === "interiors" ? "/business/salt-walls" : s.id === "oem" ? "/business/oem" : "/business?sector=" + s.id,
        l(s),
      ]),
      extra: [
        ["/business", t("探索專業合作", "Explore professional")],
        ["/business/salt-walls", t("空間光影研究", "Architectural light study")],
      ],
      image: "wall-panel",
    },
  };

  const localeLabel = { zh: "繁中", en: "EN", ja: "日本語", ko: "한국어" }[lang];
  const localeFlag = { zh: "tw", en: "us", ja: "jp", ko: "kr" }[lang];
  const data = activeMega ? megaData[activeMega] : null;

  return (
    <>
      <header id="header" className={`site-header ${isHome ? "on-gallery" : ""} ${scrolled ? "scrolled" : ""}`}>
        <div className="header-row">
          <Link href="/" className="wordmark" aria-label="MONTARA home">
            <Wordmark />
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            {navItems.map(([id, label]) => (
              <button
                key={id}
                type="button"
                data-menu={id}
                aria-expanded={activeMega === id}
                aria-controls="mega-menu"
                onClick={() => setActiveMega((cur) => (cur === id ? "" : id))}
              >
                {label}
                <span className="nav-dot" />
              </button>
            ))}
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="locale-trigger"
              aria-label="Language and market"
              onClick={() => openOverlay("locale")}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <img
                src={`/assets/flags/${localeFlag}.svg`}
                alt=""
                aria-hidden="true"
                width={16}
                height={12}
                style={{ objectFit: "cover", borderRadius: 2, flexShrink: 0 }}
              />
              {localeLabel}
              <span> / {currency}</span>
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label={t("搜尋商品", "Search products", "商品検索", "상품 검색")}
              onClick={() => openOverlay("search")}
            >
              <Icon id="search" />
            </button>
            <Link
              href={user ? "/account" : "/login"}
              className="icon-button desktop-only"
              aria-label={
                user
                  ? t("我的 MONTARA", "My MONTARA", "マイ MONTARA", "마이 MONTARA")
                  : t("登入", "Log in", "ログイン", "로그인")
              }
            >
              <Icon id="user" />
            </Link>
            <button
              type="button"
              className="bag-button"
              aria-label={t("開啟購物袋", "Open shopping bag", "バッグを開く", "쇼핑백 열기")}
              onClick={() => openOverlay("bag")}
            >
              <Icon id="bag" />
              <b>{bagCount}</b>
            </button>
            <button
              type="button"
              className="icon-button menu-button"
              aria-label={t("開啟選單", "Open menu", "メニュー", "메뉴")}
              onClick={() => openOverlay("menu")}
            >
              <Icon id="menu" />
            </button>
          </div>
        </div>
      </header>
      <div id="mega-menu" className="mega-menu" hidden={!activeMega}>
        {data && (
          <>
            <div className="mega-copy">
              <p className="eyebrow">THE HOUSE OF MONTARA</p>
              <h2>{data.title}</h2>
              <div>
                {data.extra.map(([u, n]) => (
                  <Link key={u} href={u} className="text-link" onClick={() => setActiveMega("")}>
                    <span>{n}</span>
                    <Icon id="arrow" />
                  </Link>
                ))}
              </div>
            </div>
            <div className="mega-links">
              {data.links.map(([u, n], i) => (
                <Link key={u} href={u} onClick={() => setActiveMega("")}>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  <span>{n}</span>
                  <Icon id="arrow" />
                </Link>
              ))}
            </div>
            <div className="mega-object">
              <img src={`/assets/${data.image}.webp`} alt="" />
            </div>
            <button
              type="button"
              className="icon-button mega-close"
              aria-label="Close menu"
              onClick={() => setActiveMega("")}
            >
              <Icon id="close" />
            </button>
          </>
        )}
      </div>
    </>
  );
}
