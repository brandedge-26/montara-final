"use client";

import { useApp } from "@/lib/state/AppContext";
import { PageTop } from "@/components/PageTop";
import { SectionHead } from "@/components/SectionHead";
import { ArrowLink } from "@/components/LinkButtons";

const steps: [string, string, string, string, string, string, string][] = [
  ["01", "THE ELEMENT", "保留自然。", "Preserve the character.", "天然礦物的色澤與紋理，讓每一件物件有自己的樣貌。", "Natural colour and grain give each mineral object its own character.", "mineral-macro"],
  ["02", "THE FORM", "思考用途。", "Consider the purpose.", "從料理到沐浴，每一個形式，都應回應清楚的用途。", "From culinary to bathing, every form should begin with a clear intended use.", "soap"],
  ["03", "THE RITUAL", "融入日常。", "Make room for ritual.", "給平凡的片刻，一份恰到好處的用心。", "Bring just a little more intention to an ordinary moment.", "spa-architecture"],
];

export default function StoryPage() {
  const { t } = useApp();
  return (
    <>
      <PageTop
        small="THE HOUSE OF MONTARA"
        title={t("源自大地，<br>回歸日常。", "From earth.<br>To <em>ritual.</em>")}
        desc={t(
          "MONTARA 喜馬拉雅礦物生活。以自然為起點，重新想像日常的形態。",
          "MONTARA. Himalayan mineral wellness. A new perspective on the everyday, beginning with nature.",
        )}
      />
      <div className="story-macro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/mineral-macro.webp" alt={t("天然粉紅礦物紋理", "Natural pink mineral texture")} />
        <span>NATURAL ORIGIN. REFINED RITUAL. MODERN LIVING.</span>
      </div>
      <section className="section story-intro">
        <h2 dangerouslySetInnerHTML={{ __html: t("好好生活，<br>可以從一件物件開始。", "A considered life.<br><em>A simple beginning.</em>") }} />
        <p className="body-copy">
          {t(
            "我們以天然礦物的肌理、色澤與形態為靈感，探索它們如何走進沐浴、觸感、居家與味覺。MONTARA 的世界，不只是一件物件，而是一種用心的日常。",
            "We take inspiration from mineral grain, colour and form, exploring its place in the bath, the body, the home and the table. The world of MONTARA is more than an object. It is a considered way to meet the everyday.",
          )}
        </p>
      </section>
      <section className="story-timeline section">
        {steps.map(([n, tag, titleZh, titleEn, descZh, descEn, image]) => (
          <article key={n} className="story-step reveal">
            <div>
              <span>{n}</span>
              <p className="eyebrow">{tag}</p>
              <h2>{t(titleZh, titleEn)}</h2>
              <p className="body-copy">{t(descZh, descEn)}</p>
            </div>
            <div className="story-step-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/assets/${image}.webp`} alt={t(titleZh, titleEn)} loading="lazy" />
            </div>
          </article>
        ))}
      </section>
      <section className="section story-transparency">
        <div>
          <SectionHead small="A CONSIDERED PERSPECTIVE" title={t("美感，<br>也需要清楚的資訊。", "Beauty, with<br><em>clarity.</em>")} />
        </div>
        <div>
          <p className="body-copy">
            {t(
              "正式系列的來源、產品規格、養護說明與包裝資訊，將以可確認的資料呈現。我們不以未證實的健康或環境承諾，代替物件本身的價值。",
              "Sourcing, product specifications, care guidance and packaging information for the live collection will be grounded in confirmed information. An object should speak through its material and purpose, with clear guidance alongside it.",
            )}
          </p>
          <ArrowLink href="/support/care">{t("閱讀材質養護", "Read about object care")}</ArrowLink>
        </div>
      </section>
    </>
  );
}
