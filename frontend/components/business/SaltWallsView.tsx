"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { findProduct, collectionPath, type Product } from "@/lib/data/products";
import { PageTop } from "../PageTop";
import { SectionHead } from "../SectionHead";
import { ProductGrid } from "../ProductCard";
import { WallStudio } from "./WallStudio";

const COLLECTION_IDS = [51, 52, 58, 59];

export function SaltWallsView() {
  const { t } = useApp();

  // One-time read of the ?sector= query param on mount — see ShopView.tsx
  // for the same pattern; keeps this route statically prerenderable.
  const [sector, setSector] = useState("spa-hotel");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("sector");
    if (fromUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSector(fromUrl);
    }
  }, []);

  const collectionProducts = COLLECTION_IDS.map(findProduct).filter((p): p is Product => Boolean(p));

  return (
    <>
      <PageTop
        small="THE ARCHITECTURAL LIGHT STUDY"
        title={t("以礦物，<br>重新構思空間。", "A new perspective<br>on <em>space.</em>")}
        desc={t(
          "調整尺寸、排列與光線，為你的專案建立一份空間研究。此圖為示意，並非工程或施工圖。",
          "Explore dimensions, pattern and illustrative light. A schematic study for a project conversation, rather than an engineering or construction specification.",
        )}
      />
      <WallStudio sector={sector} />
      <section className="section">
        <SectionHead
          small="THE ARCHITECTURAL COLLECTION"
          title={t("材質，與你的想像。", "Material, and<br><em>your imagination.</em>")}
          href={collectionPath("professional")}
          label={t("探索系列", "Explore the collection")}
        />
        <div className="object-grid">
          <ProductGrid list={collectionProducts} />
        </div>
      </section>
    </>
  );
}
