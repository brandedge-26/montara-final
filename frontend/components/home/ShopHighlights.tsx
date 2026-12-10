"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { fetchAdminProducts, type AdminCatalogProduct } from "@/lib/adminCatalog";
import { SectionHead } from "../SectionHead";
import { AdminProductCard } from "../AdminProductCard";

// The admin-managed catalog (see backend/src/models/product.model.js) is a
// separate, live-editable pool of products alongside the hardcoded one the
// rest of the home page draws from — surfacing a few of them here means the
// home page actually reflects whatever the shop currently has, not just the
// fixed concept catalog.
export function ShopHighlights() {
  const { t } = useApp();
  const [products, setProducts] = useState<AdminCatalogProduct[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchAdminProducts().then((all) => {
      if (cancelled) return;
      const sorted = all
        .slice()
        .sort((a, b) => (a.featured !== "none" ? -1 : 0) - (b.featured !== "none" ? -1 : 0));
      setProducts(sorted.slice(0, 8));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!products.length) return null;

  return (
    <section className="section house-object-edit">
      <SectionHead
        small="FROM THE SHOP"
        title={t("此刻，<br>店內正在發生。", "Straight from<br><em>the shop floor.</em>")}
        href="/shop"
        label={t("探索所有物件", "Explore every object")}
      />
      <div className="object-grid">
        {products.map((p) => (
          <AdminProductCard key={p._id} p={p} />
        ))}
      </div>
    </section>
  );
}
