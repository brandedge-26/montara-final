"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { articles, type Article } from "@/lib/data/editorial";
import { findProduct, type Product } from "@/lib/data/products";
import { Icon } from "../Icons";
import { ArrowLink } from "../LinkButtons";
import { SectionHead } from "../SectionHead";
import { ProductGrid } from "../ProductCard";

export function ArticleDossier({ article }: { article: Article }) {
  const { t, l } = useApp();
  const a = article;
  const related = a.related
    .map((id) => findProduct(id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);
  const next = articles[(articles.indexOf(a) + 1) % articles.length];
  // Articles only have zh/en copy — warn ja/ko readers they're seeing the
  // English version, same fallback note the original site showed.
  const englishOnlyNote = t("", "", "この記事は英語版で表示しています。", "이 기사는 영어로 표시됩니다.");

  return (
    <>
      <article className="article-page">
        <header className="article-heading">
          <Link href="/journal" className="back-link">
            <Icon id="arrow" />
            {t("回到生活誌", "Back to the journal")}
          </Link>
          <p className="eyebrow">
            {a.category} / {a.readingMinutes} MIN READ
          </p>
          <h1>{l(a.title)}</h1>
          <p>{l(a.excerpt)}</p>
          {englishOnlyNote && <small className="micro-note">{englishOnlyNote}</small>}
        </header>
        <div className="article-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/assets/${a.image}.webp`} alt={l(a.title)} />
        </div>
        <div className="article-body">
          {a.sections.map((s, i) => (
            <section key={i}>
              <span>{`0${i + 1}`}</span>
              <h2>{l(s.heading)}</h2>
              <p>{l(s.text)}</p>
            </section>
          ))}
          <div className="article-end">MONTARA™ / HIMALAYAN MINERAL WELLNESS</div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="section">
          <SectionHead
            small="THE OBJECTS IN THE STORY"
            title={t("把靈感，帶進日常。", "Bring the thought<br><em>into your everyday.</em>")}
          />
          <div className="object-grid">
            <ProductGrid list={related} />
          </div>
        </section>
      )}
      <section className="section next-story">
        <p className="eyebrow">CONTINUE READING</p>
        <ArrowLink href={`/journal/${next.id}`}>{l(next.title)}</ArrowLink>
      </section>
    </>
  );
}
