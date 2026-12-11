"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { SectionHead } from "../SectionHead";

interface Pick {
  slug: string;
  name: string;
  image: string;
}

// The full Bath Salt scent range — the original plus seven new variants,
// all real admin-catalog products.
const BATH_SALTS: Pick[] = [
  { slug: "bath-salt", name: "Bath Salt — Original Form", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990230/montara/products/opfshhu7bl8cfxg1ocqz.png" },
  { slug: "bath-salt-lavender", name: "Bath Salt — Lavender", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993073/montara/products/bwl5fnzmbbdbqdmrh0lq.png" },
  { slug: "bath-salt-rose", name: "Bath Salt — Rose", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993074/montara/products/mip4kozkuh55d06gddq2.png" },
  { slug: "bath-salt-jasmine", name: "Bath Salt — Jasmine", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993075/montara/products/r5xabizxvyfi5tcmmafh.png" },
  { slug: "bath-salt-eucalyptus", name: "Bath Salt — Eucalyptus", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993076/montara/products/ber3qveo1sornrjnxys9.png" },
  { slug: "bath-salt-mint", name: "Bath Salt — Mint", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993077/montara/products/bbospydaebpldlzij5yx.png" },
  { slug: "bath-salt-calendula", name: "Bath Salt — Calendula", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993078/montara/products/en4jjqlu2q5z8mrdpo1c.png" },
  { slug: "bath-salt-ocean-breeze", name: "Bath Salt — Ocean Breeze", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993079/montara/products/v2u6tadmohmsqxnzxrb4.png" },
];

export function BathSaltRituals() {
  const { t } = useApp();

  return (
    <section className="section house-object-edit cotton-craft-bags">
      <SectionHead
        small="BATH SALT RITUALS"
        title={t("八種香氣，<br>一場沐浴儀式。", "Eight scents,<br><em>one bathing ritual.</em>")}
        href="/collections/bath"
        label={t("探索所有香氣", "Explore every scent")}
      />
      <div className="journal-grid cotton-craft-grid cotton-craft-grid-4">
        {BATH_SALTS.map((p) => (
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
