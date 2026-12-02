"use client";

import { useApp } from "@/lib/state/AppContext";
import { findProduct } from "@/lib/data/products";
import { SectionHead } from "../SectionHead";
import { ProductGrid } from "../ProductCard";

const ids = [27, 34, 42, 11, 50, 5];

export function ObjectEdit() {
  const { t } = useApp();
  const list = ids.map((id) => findProduct(id)!).filter(Boolean);

  return (
    <section className="section house-object-edit">
      <SectionHead
        small="03 / THE OBJECT EDIT"
        title={t("各有形態。<br>各有日常。", "Distinct forms.<br><em>Individual rituals.</em>")}
        href="/shop"
        label={t("探索所有系列", "Explore every collection")}
      />
      <div className="object-grid">
        <ProductGrid list={list} />
      </div>
    </section>
  );
}
