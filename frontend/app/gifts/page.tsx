"use client";

import { useApp } from "@/lib/state/AppContext";
import { products, collectionPath } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { SectionHead } from "@/components/SectionHead";
import { ButtonLink, ArrowLink } from "@/components/LinkButtons";
import { ProductGrid } from "@/components/ProductCard";
import { Icon } from "@/components/Icons";

const directions: [string, string, string, string][] = [
  ["For one", "personal", "獻給一個人", "/ritual-finder?intent=gift"],
  ["For a home", "home", "獻給一個家", collectionPath("home")],
  ["For a team", "team", "獻給一個團隊", "/business?sector=corporate"],
];

export default function GiftsPage() {
  const { t } = useApp();
  const items = products.filter((p) => p.gift);

  return (
    <>
      <PageTop
        small="THE MONTARA GIFT EDIT"
        title={t("贈予一份，<br>從容的日常。", "A ritual,<br><em>thoughtfully shared.</em>")}
        desc={t(
          "從個人禮遇到企業心意，以天然礦物，構思一份值得珍藏的選擇。",
          "From a personal gesture to a shared intention. Explore a considered gift in natural mineral.",
        )}
        extra={<ButtonLink href="/ritual-finder?intent=gift">{t("找到合適的禮遇", "Find a thoughtful gift")}</ButtonLink>}
      />
      <section className="gift-hero">
        <div className="gift-orbit" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/gift.webp" alt={t("MONTARA 礦物禮盒設計概念", "MONTARA mineral gift box concept")} />
        <span>THE ART OF GIVING, RECONSIDERED.</span>
      </section>
      <section className="section">
        <SectionHead small="A CONSIDERED GESTURE" title={t("用心，不必複雜。", "Considered,<br><em>by nature.</em>")} />
        <div className="gift-directions">
          {directions.map(([en, id, zh, url], i) => (
            <a key={id} href={url}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              <h3>{t(zh, en)}</h3>
              <Icon id="arrow" />
            </a>
          ))}
        </div>
        <div className="object-grid">
          <ProductGrid list={items} />
        </div>
      </section>
      <section className="section packaging-feature">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/gift.webp" alt={t("包裝設計概念", "Packaging design concept")} loading="lazy" />
        <div>
          <p className="eyebrow">THE PRESENTATION MATTERS</p>
          <h2 dangerouslySetInnerHTML={{ __html: t("細節，<br>也是心意。", "The gesture<br>is in the <em>detail.</em>") }} />
          <p className="body-copy">
            {t(
              "以克制的字體、天然觸感與細緻陳列，構思 MONTARA 禮盒的視覺方向。實際包裝與禮贈服務將隨正式系列確認。",
              "A visual direction of restrained typography, tactile materials and considered presentation. Final packaging and gifting services will be confirmed with the live collection.",
            )}
          </p>
          <ArrowLink href="/business/oem">{t("探索品牌客製", "Explore a private-label direction")}</ArrowLink>
        </div>
      </section>
    </>
  );
}
