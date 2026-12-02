"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { collectionPath } from "@/lib/data/products";
import { Icon } from "../Icons";

export function DiscoveryPaths() {
  const { t } = useApp();

  const paths = [
    { n: "01", url: "/shop", zh: "按系列探索", en: "Explore the collection", detailZh: "身體、家居、餐桌與禮遇", detailEn: "Care, home, table and gifting" },
    { n: "02", url: collectionPath("bags"), zh: "探索女士包袋", en: "Discover ladies bags", detailZh: "八款帆布、斜背與黃麻款式", detailEn: "Eight canvas, crossbody and jute styles" },
    { n: "03", url: "/business", zh: "規劃專業合作", en: "Plan a professional project", detailZh: "SPA、飯店、餐飲與空間", detailEn: "SPA, hospitality and spaces" },
  ];

  return (
    <section className="discovery-paths" aria-label={t("開始探索 MONTARA", "Start exploring MONTARA")}>
      <div className="discovery-paths-intro">
        <span>MONTARA / START HERE</span>
        <p>{t("從你的需求出發。", "Begin with what matters to you.")}</p>
      </div>
      <div className="discovery-paths-grid">
        {paths.map((p) => (
          <Link key={p.n} href={p.url} className="discovery-path">
            <span className="path-index">{p.n}</span>
            <strong>{t(p.zh, p.en)}</strong>
            <small>{t(p.detailZh, p.detailEn)}</small>
            <Icon id="arrow" />
          </Link>
        ))}
      </div>
    </section>
  );
}
