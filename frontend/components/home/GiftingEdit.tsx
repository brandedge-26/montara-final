"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { SectionHead } from "../SectionHead";

interface Pick {
  slug: string;
  name: string;
  image: string;
}

// Six real, gift-flagged admin-catalog products — half freshly added, half
// already in the catalog — standing in as the home page's gifting showcase.
const GIFTS: Pick[] = [
  { slug: "himalayan-pink-salt-massage-heart-gift-set", name: "Himalayan Pink Salt Massage Heart Gift Set", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993080/montara/products/ruv5wpzeqdzjde4pitpc.png" },
  { slug: "montara-luxury-wellness-box", name: "MONTARA Luxury Wellness Box", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990467/montara/products/phdlomkuf6mrixiea9mz.png" },
  { slug: "himalayan-pink-salt-premium-gift-jar", name: "Himalayan Pink Salt Premium Gift Jar", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990911/montara/products/svbh3b342e8el91dbbj7.png" },
  { slug: "himalayan-pink-salt-black-gold-gift-box", name: "Himalayan Pink Salt Black & Gold Gift Box", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993082/montara/products/cxuok9ymmfv2iiuvu2kr.png" },
  { slug: "montara-outdoor-cooking-gift-set", name: "MONTARA Outdoor Cooking Gift Set", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990745/montara/products/lztd8ufionaxovg8n3xl.png" },
  { slug: "himalayan-salt-foot-soak-set", name: "Himalayan Salt Foot Soak Set", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993084/montara/products/cc5iivcqutaoc4niaqrg.png" },
];

export function GiftingEdit() {
  const { t } = useApp();

  return (
    <section className="section house-object-edit cotton-craft-bags">
      <SectionHead
        small="THE GIFTING EDIT"
        title={t("用心準備的禮物，<br>為重要的人。", "Thoughtfully packaged,<br><em>for someone who matters.</em>")}
        href="/gifts"
        label={t("探索所有禮遇", "Explore every gift")}
      />
      <div className="journal-grid cotton-craft-grid">
        {GIFTS.map((p) => (
          <Link key={p.slug} href={`/product/${p.slug}`} className="cotton-craft-card">
            <div className="cotton-craft-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.name} loading="lazy" decoding="async" />
            </div>
            <h3>{p.name}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
