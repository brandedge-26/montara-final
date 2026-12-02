"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { sectors, findProduct, type Product } from "@/lib/data/products";
import { PageTop } from "../PageTop";
import { SectionHead } from "../SectionHead";
import { ButtonLink, ArrowLink } from "../LinkButtons";
import { Icon } from "../Icons";
import { ProductGrid } from "../ProductCard";

const sectorHref = (id: string) =>
  id === "interiors" ? "/business/salt-walls" : id === "oem" ? "/business/oem" : `/business/brief?sector=${id}`;

export function BusinessView({ oem = false }: { oem?: boolean }) {
  const { t, l } = useApp();

  // One-time read of the ?sector= query param on mount — see ShopView.tsx
  // for the same pattern; keeps this route statically prerenderable.
  const [sectorId, setSectorId] = useState<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSectorId(params.get("sector"));
  }, []);
  const sector = sectors.find((s) => s.id === sectorId) ?? sectors[0];

  const processSteps: [string, string, string][] = [
    ["01", t("物件方向", "Object direction"), t("用途、形式與礦物材質偏好。", "Purpose, form and mineral material preferences.")],
    ["02", t("品牌呈現", "Brand expression"), t("識別、包裝與禮贈的視覺方向。", "Identity, packaging and gifting presentation.")],
    ["03", t("需求提案", "A focused brief"), t("數量方向、時間與聯絡資訊。", "Indicative quantities, timeline and contact details.")],
  ];

  const sectorProducts = sector.ids.map(findProduct).filter((p): p is Product => Boolean(p));

  return (
    <>
      <PageTop
        small={oem ? "MONTARA OEM & PRIVATE LABEL" : "MONTARA PROFESSIONAL"}
        title={
          oem
            ? t("共同構思，<br>你的礦物世界。", "Your vision.<br><em>Our element.</em>")
            : t("超越物件，<br>創造完整體驗。", "Beyond an object.<br><em>An entire experience.</em>")
        }
        desc={
          oem
            ? t(
                "從物件形式、品牌識別到包裝方向，為下一個計畫整理一份清楚的提案。",
                "From object forms and brand identity to packaging direction. Begin a considered brief for your next project.",
              )
            : t(
                "為 SPA、飯店、餐飲、零售、建築與品牌客製，探索礦物的更多可能。",
                "Explore the possibilities of mineral across hospitality, culinary, retail, architecture and private label.",
              )
        }
        extra={
          <ButtonLink href={oem ? "/business/brief?sector=oem" : "/business/salt-walls"}>
            {oem ? t("開啟我的專案", "Begin my project") : t("探索空間光影研究", "Explore the architectural light study")}
          </ButtonLink>
        }
      />
      <div className="professional-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/assets/${oem ? "gift" : "spa-architecture"}.webp`}
          className={oem ? "contain" : ""}
          alt={t("MONTARA 專業概念影像", "MONTARA professional concept imagery")}
        />
        <div className="architect-line line-a" />
        <div className="architect-line line-b" />
        <span>{oem ? "OBJECT · IDENTITY · PRESENTATION" : "MATERIAL · LIGHT · SPACE"}</span>
      </div>
      <section className="section">
        <SectionHead
          small="A CONVERSATION, AT EVERY SCALE"
          title={t("讓計畫，<br>從清楚的方向開始。", "A considered<br><em>starting point.</em>")}
        />
        <div className="sector-grid">
          {sectors.map((s, i) => (
            <Link key={s.id} href={sectorHref(s.id)} className="sector-card">
              <span>0{i + 1}</span>
              <h3>{l(s)}</h3>
              <p>{l(s.desc)}</p>
              <Icon id="arrow" />
            </Link>
          ))}
        </div>
      </section>
      {oem && (
        <section className="section oem-process">
          {processSteps.map(([n, title, desc]) => (
            <article key={n}>
              <span>{n}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </section>
      )}
      <section className="section selected-sector">
        <div>
          <p className="eyebrow">PROFESSIONAL OBJECT STUDIES</p>
          <h2>{l(sector)}</h2>
          <p className="body-copy">{l(sector.desc)}</p>
          <ArrowLink href={`/business/brief?sector=${sector.id}`}>{t("整理我的需求", "Prepare my brief")}</ArrowLink>
        </div>
        <div className="object-grid">
          <ProductGrid list={sectorProducts} compact />
        </div>
      </section>
    </>
  );
}
