"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import type { Article } from "@/lib/data/editorial";
import { Icon } from "./Icons";

export function ArticleCard({ a }: { a: Article }) {
  const { l } = useApp();
  return (
    <Link href={`/journal/${a.id}`} className="journal-card">
      <div className="journal-image">
        <img src={`/assets/${a.image}.webp`} alt={l(a.title)} loading="lazy" />
        <span>
          <Icon id="arrow" />
        </span>
      </div>
      <p className="eyebrow">
        {a.category} / {a.readingMinutes} MIN
      </p>
      <h3>{l(a.title)}</h3>
      <p>{l(a.excerpt)}</p>
    </Link>
  );
}
