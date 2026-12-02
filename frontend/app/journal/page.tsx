"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { articles } from "@/lib/data/editorial";
import { PageTop } from "@/components/PageTop";
import { ArticleCard } from "@/components/ArticleCard";

export default function JournalPage() {
  const { t } = useApp();
  const router = useRouter();
  const [category, setCategory] = useState("all");

  useEffect(() => {
    // One-time read of the browser's URL on mount (see ShopView for the
    // same pattern) — keeps this route statically prerenderable.
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCategory(params.get("category") || "all");
  }, []);

  const groups = Array.from(new Set(articles.map((a) => a.category)));
  const list = category === "all" ? articles : articles.filter((a) => a.category === category);

  const selectCategory = (next: string) => {
    setCategory(next);
    router.replace(next === "all" ? "/journal" : `/journal?category=${encodeURIComponent(next)}`, { scroll: false });
  };

  return (
    <>
      <PageTop
        small="THE MONTARA JOURNAL"
        title={t("生活，<br>值得細讀。", "A slower<br><em>point of view.</em>")}
        desc={t("礦物、設計與日常儀式的細緻閱讀。", "Considered reading on mineral, design and everyday rituals.")}
      />
      <section className="section journal-index">
        <div className="pill-tabs">
          <button type="button" className={category === "all" ? "active" : ""} onClick={() => selectCategory("all")}>
            {t("所有誌事", "All stories")}
          </button>
          {groups.map((c) => (
            <button key={c} type="button" className={category === c ? "active" : ""} onClick={() => selectCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="journal-grid">
          {list.map((a) => (
            <ArticleCard key={a.id} a={a} />
          ))}
        </div>
      </section>
    </>
  );
}
