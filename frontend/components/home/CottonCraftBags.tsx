"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { SectionHead } from "../SectionHead";

interface BagPick {
  slug: string;
  name: string;
  image: string;
}

// Six real admin-catalog bags, background removed, standing in as a focused
// showcase for the ladies-bags collection — distinct from the general
// ShopHighlights rail above.
const BAGS: BagPick[] = [
  { slug: "leather-tote-with-bear-charm", name: "Leather Tote with Bear Charm", image: "/hero-images/bags/leather-tote-with-bear-charm.png" },
  { slug: "rose-noire-crossbody-tote", name: "Rose Noire Crossbody Tote", image: "/hero-images/bags/rose-noire-crossbody-tote.png" },
  { slug: "clover-butterfly-canvas-tote", name: "Clover & Butterfly Canvas Tote", image: "/hero-images/bags/clover-butterfly-canvas-tote.png" },
  { slug: "straw-basket-bag-with-chain-handle", name: "Straw Basket Bag with Chain Handle", image: "/hero-images/bags/straw-basket-bag-with-chain-handle.png" },
  { slug: "lotus-pond-ink-painting-tote", name: "Lotus Pond Ink Painting Tote", image: "/hero-images/bags/lotus-pond-ink-painting-tote.png" },
  { slug: "classic-navy-canvas-tote", name: "Classic Navy Canvas Tote", image: "/hero-images/bags/classic-navy-canvas-tote.png" },
];

export function CottonCraftBags() {
  const { t } = useApp();

  return (
    <section className="section house-object-edit cotton-craft-bags">
      <SectionHead
        small="COTTON CRAFT LADIES FANCY BAGS"
        title={t("棉織工藝，<br>女士的日常配件。", "Cotton craft,<br><em>carried every day.</em>")}
        href="/collections/bags"
        label={t("探索所有包袋", "Explore every bag")}
      />
      <div className="journal-grid cotton-craft-grid">
        {BAGS.map((bag) => (
          <Link key={bag.slug} href={`/product/${bag.slug}`} className="cotton-craft-card">
            <div className="cotton-craft-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bag.image} alt={bag.name} loading="lazy" decoding="async" />
            </div>
            <h3>{bag.name}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
