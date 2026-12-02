"use client";

import { useApp } from "@/lib/state/AppContext";
import { articles } from "@/lib/data/editorial";
import { SectionHead } from "../SectionHead";
import { ArticleCard } from "../ArticleCard";

export function JournalTeaser() {
  const { t } = useApp();
  const featured = [articles[0], articles[2], articles[4]].filter(Boolean);

  return (
    <section className="section journal-section">
      <SectionHead
        small="07 / THE MONTARA JOURNAL"
        title={t("生活，<br>值得細讀。", "A considered<br><em>point of view.</em>")}
        href="/journal"
        label={t("閱讀生活誌", "Explore the journal")}
      />
      <div className="journal-grid">
        {featured.map((a) => (
          <ArticleCard key={a.id} a={a} />
        ))}
      </div>
    </section>
  );
}
