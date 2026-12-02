"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { findProduct, productPath } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { ArrowLink } from "@/components/LinkButtons";
import { Icon } from "@/components/Icons";

const FILMS = [
  { id: "evening", productId: 23, asset: "bath" },
  { id: "touch", productId: 33, asset: "massage" },
  { id: "light", productId: 41, asset: "candle" },
] as const;

// This is a pre-launch preview site with no real motion footage yet (the
// original vanilla-JS build simulated one with a timed caption loop inside
// the global slide-in overlay). Rather than wiring a new overlay mode into
// the shared AppContext, this renders the same "digital object study" look
// as a self-contained in-page panel.
export default function TvPage() {
  const { t, name } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [phraseIndex, setPhraseIndex] = useState(0);

  const phrases = [
    t("源自天然。", "Naturally formed."),
    t("細緻的形態。", "A considered form."),
    t("專屬你的片刻。", "A moment, entirely yours."),
    t("讓日常，回歸本質。", "Return to your own rhythm."),
  ];
  const phraseCount = phrases.length;

  useEffect(() => {
    if (!openId || !playing) return;
    const timer = setInterval(() => setPhraseIndex((i) => (i + 1) % phraseCount), 6000);
    return () => clearInterval(timer);
  }, [openId, playing, phraseCount]);

  const titles: Record<(typeof FILMS)[number]["id"], string> = {
    evening: t("夜晚，慢下來。", "An evening, unhurried."),
    touch: t("自然的觸感。", "The nature of touch."),
    light: t("讓光，留在日常。", "A little light, every day."),
  };

  const active = FILMS.find((f) => f.id === openId);
  const activeProduct = active ? findProduct(active.productId) : null;

  const open = (id: string) => {
    setOpenId(id);
    setPlaying(true);
    setPhraseIndex(0);
  };

  return (
    <>
      <PageTop
        small="MONTARA TV"
        title={t("感受礦物，<br>另一種節奏。", "The element,<br><em>in motion.</em>")}
        desc={t(
          "以原創動態物件研究，探索 MONTARA 的視覺世界。此系列為數位概念影像。",
          "Original motion studies of the MONTARA visual world. A collection of digital object concepts.",
        )}
      />
      <section className="section tv-grid">
        {FILMS.map((f, i) => (
          <button key={f.id} type="button" className="tv-card" onClick={() => open(f.id)}>
            <div>
              <span className="film-orbit" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/assets/${f.asset}.webp`} alt={titles[f.id]} />
              <span className="play-button">
                <Icon id="play" />
              </span>
            </div>
            <small>0{i + 1} / DIGITAL OBJECT STUDY</small>
            <h2>{titles[f.id]}</h2>
            <span>00:24 / {t("播放研究", "PLAY STUDY")}</span>
          </button>
        ))}
      </section>
      {active && activeProduct && (
        <section className="section">
          <div className="film-player" role="dialog" aria-modal="true" aria-label={titles[active.id]}>
            <button
              type="button"
              className="icon-button"
              aria-label={t("關閉", "Close")}
              onClick={() => setOpenId(null)}
              style={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}
            >
              <Icon id="close" />
            </button>
            <div className="film-stone" />
            <span className="film-label">MONTARA / DIGITAL OBJECT STUDY</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="film-object" src={`/assets/${activeProduct.asset}.webp`} alt={name(activeProduct)} />
            <div className="film-caption">
              <small>HIMALAYAN MINERAL WELLNESS</small>
              <h2>{phrases[phraseIndex]}</h2>
            </div>
            <div className="film-controls">
              <button
                type="button"
                className="icon-button"
                aria-label={playing ? t("暫停播放", "Pause motion study") : t("繼續播放", "Play motion study")}
                onClick={() => setPlaying((p) => !p)}
              >
                <Icon id={playing ? "pause" : "play"} />
              </button>
            </div>
          </div>
          <div className="film-after">
            <span>{name(activeProduct)}</span>
            <ArrowLink href={productPath(activeProduct)}>{t("探索這件物件", "Explore the object")}</ArrowLink>
          </div>
        </section>
      )}
    </>
  );
}
