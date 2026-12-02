"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { intentions } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { ButtonLink } from "@/components/LinkButtons";
import { Icon } from "@/components/Icons";

export default function WellnessPage() {
  const { t, l } = useApp();

  return (
    <>
      <PageTop
        small="MONTARA WELLNESS"
        title={t("回到當下，<br>從一場儀式開始。", "Return to<br><em>your own rhythm.</em>")}
        desc={t(
          "為沐浴、觸感、空間與餐桌，留一份用心。",
          "A considered moment for the bath, the body, the home and the table.",
        )}
        extra={<ButtonLink href="/ritual-finder">{t("尋找我的儀式", "Find my ritual")}</ButtonLink>}
      />
      <div className="wellness-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/spa-architecture.webp"
          alt={t("明亮天然石材 SPA 建築概念", "Bright natural stone spa architecture concept")}
        />
        <span>THE ART OF MAKING TIME.</span>
      </div>
      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A MOMENT FOR EVERY INTENTION</p>
            <h2 dangerouslySetInnerHTML={{ __html: t("選擇此刻的心境。", "How would you<br>like to <em>feel?</em>") }} />
          </div>
        </div>
        <div className="intention-grid">
          {intentions.map((i) => (
            <Link key={i.id} href={`/ritual-finder?intent=${i.id}`} className="intention-card">
              <Icon id={i.icon} />
              <h3>{l(i)}</h3>
              <span>
                <Icon id="arrow" />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section lab-section">
        <div>
          <p className="eyebrow">CONSIDERED OBJECTS, PERSONALLY COMPOSED</p>
          <h2 dangerouslySetInnerHTML={{ __html: t("屬於你，<br>也適合你的片刻。", "Yours, by<br><em>intention.</em>") }} />
          <p className="body-copy">
            {t(
              "從礦物的用途開始，把喜歡的物件組合在一起。為這份選擇命名，日後繼續探索。",
              "Start with an intended purpose. Bring the objects you love together. Give the selection a name, then return to it whenever you like.",
            )}
          </p>
          <ButtonLink href="/ritual-builder">{t("開啟儀式工作台", "Open the ritual worktable")}</ButtonLink>
        </div>
        <div className="wellness-still">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/bath.webp" alt="" loading="lazy" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/massage.webp" alt="" loading="lazy" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/candle.webp" alt="" loading="lazy" />
        </div>
      </section>
    </>
  );
}
