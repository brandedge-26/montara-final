"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { SectionHead } from "../SectionHead";

interface Pick {
  slug: string;
  name: string;
  image: string;
}

// Six real admin-catalog Himalayan Pink Salt pack formats, from the
// freshly-uploaded product photography.
const PINK_SALT: Pick[] = [
  { slug: "himalayan-pink-salt-bulk-sack", name: "Himalayan Pink Salt Bulk Sack", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993067/montara/products/sls3v7dgococqajpzqrt.png" },
  { slug: "himalayan-pink-salt-grinder-jar", name: "Himalayan Pink Salt Grinder Jar", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993068/montara/products/qvgpm54qhlsf7ykcon4j.png" },
  { slug: "himalayan-pink-salt-gold-lid-jar", name: "Himalayan Pink Salt Gold Lid Jar", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993069/montara/products/v0usxfug0azm1xccpuic.png" },
  { slug: "himalayan-pink-salt-kraft-pouch", name: "Himalayan Pink Salt Kraft Pouch", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993070/montara/products/sehk1zycjahkj7xrtnre.png" },
  { slug: "himalayan-pink-salt-coarse-bowl", name: "Himalayan Pink Salt Coarse Bowl", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993070/montara/products/nlugksnfamvg5vebbs1m.png" },
  { slug: "himalayan-pink-salt-premium-jar", name: "Himalayan Pink Salt Premium Jar", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796993072/montara/products/ulnhhecoziodjdq6fw2m.png" },
];

export function PinkSaltCollection() {
  const { t } = useApp();

  return (
    <section className="section house-object-edit cotton-craft-bags">
      <SectionHead
        small="HIMALAYAN PINK SALT COLLECTION"
        title={t("喜馬拉雅粉鹽，<br>各種形態。", "Himalayan pink salt,<br><em>every format.</em>")}
        href="/collections/food"
        label={t("探索所有鹽品", "Explore every format")}
      />
      <div className="journal-grid cotton-craft-grid">
        {PINK_SALT.map((p) => (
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
