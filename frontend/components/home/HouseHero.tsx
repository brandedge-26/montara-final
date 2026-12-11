"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { findProduct, collectionPath } from "@/lib/data/products";
import { resolveAdminProductImage } from "@/lib/adminCatalog";
import { Icon } from "../Icons";
import { ButtonLink, ArrowLink } from "../LinkButtons";

interface Chapter {
  id: string;
  number: string;
  title: { zh: string; en: string; ja: string; ko: string };
  desc: { zh: string; en: string };
  url: string;
  tag: string;
}

const chapters: Chapter[] = [
  {
    id: "care",
    number: "01",
    title: { zh: "美妍與身體", en: "Care & beauty", ja: "ケア＆ビューティー", ko: "케어 & 뷰티" },
    desc: { zh: "沐浴、身體護理與 SPA 觸感。", en: "Bath, body care and the art of touch." },
    url: collectionPath("bath"),
    tag: "THE ART OF SELF-CARE",
  },
  {
    id: "table",
    number: "02",
    title: { zh: "餐桌與料理", en: "The table", ja: "食卓と料理", ko: "테이블 & 요리" },
    desc: { zh: "從天然調味，到料理與分享。", en: "From considered ingredients to cooking and sharing." },
    url: collectionPath("cooking"),
    tag: "A MORE CONSIDERED TABLE",
  },
  {
    id: "home",
    number: "03",
    title: { zh: "居家與禮遇", en: "Home & gifting", ja: "ホーム＆ギフト", ko: "홈 & 기프트" },
    desc: { zh: "居家擺飾、靜心片刻與精選禮盒。", en: "Objects for the home. Rituals to keep or give." },
    url: "/gifts",
    tag: "THE ART OF EVERYDAY LIVING",
  },
  {
    id: "spaces",
    number: "04",
    title: { zh: "專業與空間", en: "Professional spaces", ja: "プロフェッショナル空間", ko: "프로페셔널 공간" },
    desc: { zh: "為飯店、SPA 與建築，構思完整體驗。", en: "Complete experiences for hospitality, spa and architecture." },
    url: "/business",
    tag: "FROM AN OBJECT TO A WHOLE SPACE",
  },
];

// Real admin-catalog products standing in for three of the four chapters'
// static concept showpieces, picked to actually match each chapter's theme
// (the admin panel's own product photos, already background-removed).
// "spaces" keeps its bespoke architectural visual below — it was never a
// 3-product chapter to begin with.
const CHAPTER_SHOWPIECES: Record<string, { slug: string; name: string; image: string }[]> = {
  care: [
    { slug: "mineral-body-polish", name: "Mineral Body Polish", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796991994/montara/products/om57rcomza65igajhwvt.png" },
    { slug: "full-body-massage-stone-set", name: "Full Body Massage Stone Set", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990625/montara/products/yuwrfn7stwfwcyir2qxf.png" },
    { slug: "himalayan-salt-soap", name: "Himalayan Salt Soap", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796992011/montara/products/laowrb2kwcnjdoywrii0.png" },
  ],
  table: [
    { slug: "himalayan-pink-salt-grinder-200g", name: "Himalayan Pink Salt Grinder 200g", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990773/montara/products/nvcnk2uwonof3al74ovq.png" },
    { slug: "himalayan-salt-cooking-plate", name: "Himalayan Salt Cooking Plate", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796991114/montara/products/fxvgmyt3eft3nez56deh.png" },
    { slug: "himalayan-pink-salt-premium-gift-jar", name: "Himalayan Pink Salt Premium Gift Jar", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990911/montara/products/svbh3b342e8el91dbbj7.png" },
  ],
  home: [
    { slug: "montara-luxury-wellness-box", name: "MONTARA Luxury Wellness Box", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796990467/montara/products/phdlomkuf6mrixiea9mz.png" },
    { slug: "himalayan-salt-candle-holder", name: "Himalayan Salt Candle Holder", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796992047/montara/products/czqpuvmvjqhlvo9rz4b3.png" },
    { slug: "himalayan-salt-bowl", name: "Himalayan Salt Bowl", image: "https://res.cloudinary.com/dxalawaqk/image/upload/v1796991254/montara/products/jutpig7k5gzda2hta1gv.png" },
  ],
};

function HeroObjects({ chapter }: { chapter: Chapter }) {
  const { t, name } = useApp();

  const showpieces = CHAPTER_SHOWPIECES[chapter.id];
  if (showpieces) {
    return (
      <>
        {showpieces.map((p, i) => (
          <Link key={p.slug} href={`/product/${p.slug}`} className={`hero-showpiece showpiece-${i}`} aria-label={t("探索 ", "Explore ") + p.name}>
            <span className="hero-plinth" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hero-product" src={resolveAdminProductImage(p.image)} alt={p.name} loading="eager" />
            <span className="hero-product-marker">
              <Icon id="plus" />
              <span>{p.name}</span>
            </span>
          </Link>
        ))}
      </>
    );
  }

  if (chapter.id === "spaces") {
    const material = findProduct(51)!;
    return (
      <>
        <Link
          href="/business/salt-walls"
          className="hero-spatial-link"
          aria-label={t("開啟互動空間研究", "Open the interactive spatial study")}
        >
          <div className="spatial-model">
            <div className="model-floor" />
            <div className="model-back">
              <div className="model-illumination" />
              <div className="model-wall-grid">
                {Array.from({ length: 32 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>
            <div className="model-side" />
            <div className="model-seat" />
            <div className="model-portal" />
            <span className="model-dimension">MINERAL / LIGHT / SPACE</span>
          </div>
          <span className="spatial-hotspot">
            <Icon id="plus" />
            <span>{t("構思你的空間", "Imagine your space")}</span>
          </span>
        </Link>
        <div className="hero-material-sample">
          <img src={`/assets/${material.asset}.webp`} alt={name(material)} loading="eager" />
          <span>ARCHITECTURAL MATERIAL STUDY</span>
        </div>
      </>
    );
  }

  return null;
}

export function HouseHero() {
  const app = useApp();
  const [chapterId, setChapterId] = useState("care");
  const chapter = chapters.find((c) => c.id === chapterId) ?? chapters[0];

  // Auto-advance through the chapters, pausing while the visitor's cursor
  // is over the hero (manual clicks still work at any time).
  const pausedRef = useRef(false);
  useEffect(() => {
    const timer = setInterval(() => {
      if (pausedRef.current) return;
      setChapterId((current) => {
        const index = chapters.findIndex((c) => c.id === current);
        return chapters[(index + 1) % chapters.length].id;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const onTabKeydown = (e: React.KeyboardEvent, index: number) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? chapters.length - 1 : (index + (e.key === "ArrowRight" ? 1 : -1) + chapters.length) % chapters.length;
    setChapterId(chapters[next].id);
  };

  return (
    <section
      className="house-hero"
      aria-labelledby="house-title"
      data-house-chapter={chapter.id}
      style={{ marginTop: "clamp(78px, 8vw, 116px)" }}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
    >
      <img
        className="house-architecture"
        src="/assets/house-architecture.webp"
        alt={app.t("MONTARA 白色生活概念館建築", "MONTARA white lifestyle house architectural concept")}
        fetchPriority="high"
      />
      <div className="house-atmosphere" aria-hidden="true" />
      <div className="house-hero-copy">
        <p className="hero-house-kicker">
          <span /> MINERAL LIVING / MONTARA
        </p>
        <h1
          id="house-title"
          dangerouslySetInnerHTML={{
            __html: app.t(
              "礦物之美，<br>走進日常。",
              "Mineral living.<br><em>Made personal.</em>",
              "暮らしを、<br><em>美しく。</em>",
              "더 아름다운<br><em>일상의 세계.</em>",
            ),
          }}
        />
        <p
          className="hero-range-copy"
          dangerouslySetInnerHTML={{
            __html: app.t(
              "從礦物身體護理、蜂蜜與喜來芝，到日常包袋、居家與餐桌。<br>探索 MONTARA 的完整生活系列。",
              "Mineral care, honey and shilajit meet everyday bags, home and table.<br>Explore the full world of MONTARA.",
              "ビューティー、スパ、ホーム、食卓。<br>MONTARA の豊かな世界へ。",
              "뷰티와 바디, 스파와 터치, 홈과 테이블.<br>MONTARA의 모든 일상을 만나보세요.",
            ),
          }}
        />
        <div className="house-hero-actions">
          <ButtonLink href="/shop">{app.t("探索全部系列", "Explore the collection", "すべてのコレクション", "전체 컬렉션")}</ButtonLink>
          <ArrowLink href="/ritual-finder">{app.t("找到你的儀式", "Find your ritual", "リチュアルを探す", "리추얼 찾기")}</ArrowLink>
        </div>
        <p className="house-brand-origin">
          HIMALAYAN MINERAL WELLNESS <span>COLLECTION PREVIEW / TAIWAN</span>
        </p>
      </div>
      <div className="hero-exhibition" id="hero-exhibition">
        <div className="hero-exhibition-ring ring-one" aria-hidden="true" />
        <div className="hero-exhibition-ring ring-two" aria-hidden="true" />
        <span className="hero-study-mark">MONTARA / OBJECTS IN SPACE</span>
        <div className="hero-object-field" id="hero-object-field" role="tabpanel" aria-labelledby={`chapter-${chapter.id}`}>
          <HeroObjects chapter={chapter} />
        </div>
        <div className="hero-scene-caption">
          <span id="hero-scene-number">{chapter.number} / 04</span>
          <div>
            <small id="hero-scene-tag">{chapter.tag}</small>
            <p id="hero-scene-description">{app.l(chapter.desc)}</p>
          </div>
          <Link id="hero-scene-link" href={chapter.url} aria-label={app.t("探索目前系列", "Explore this collection")}>
            <Icon id="arrow" />
          </Link>
        </div>
      </div>
      <div className="house-chapters" role="tablist" aria-label={app.t("探索 MONTARA 世界", "Explore the MONTARA house")}>
        {chapters.map((c, i) => (
          <button
            key={c.id}
            id={`chapter-${c.id}`}
            type="button"
            role="tab"
            aria-controls="hero-object-field"
            aria-selected={chapter.id === c.id}
            tabIndex={chapter.id === c.id ? 0 : -1}
            onClick={() => setChapterId(c.id)}
            onKeyDown={(e) => onTabKeydown(e, i)}
          >
            <span>{c.number}</span>
            <strong>{app.l(c.title)}</strong>
            <Icon id="arrow" />
          </button>
        ))}
      </div>
      <div className="house-hero-foot">
        <span>SCULPTED BY NATURE. DESIGNED FOR LIFE.</span>
        <a href="#house-collections">
          {app.t("探索九大生活系列", "DISCOVER THE COLLECTIONS")}
          <Icon id="arrow" />
        </a>
        <span>TAIWAN · WORLDWIDE PERSPECTIVE</span>
      </div>
    </section>
  );
}
