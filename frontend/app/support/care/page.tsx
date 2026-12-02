"use client";

import { useApp } from "@/lib/state/AppContext";
import { care } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";

const principles: [string, string, string, string][] = [
  ["01 / 保持乾燥", "01 / KEEP DRY", "避免長時間潮濕或浸泡。", "Avoid prolonged moisture or soaking."],
  [
    "02 / 清楚用途",
    "02 / KNOW THE PURPOSE",
    "食品、沐浴、按摩與擺飾不應互相替代。",
    "Food, bathing, massage and decorative objects are not interchangeable.",
  ],
  [
    "03 / 個別說明",
    "03 / FOLLOW THE OBJECT",
    "加熱、用量與清潔方式，依各產品正式說明。",
    "Heating, quantities and cleaning require product-specific approved directions.",
  ],
];

export default function SupportCarePage() {
  const { t, l } = useApp();
  return (
    <>
      <PageTop small="MONTARA ASSISTANCE" title={t("礦物養護", "Object care")} />
      <section className="section support-section">
        <div className="care-layout">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/soap.webp" alt={t("天然礦物潔膚皂概念", "Natural mineral soap concept")} />
          </div>
          <div>
            <h2 dangerouslySetInnerHTML={{ __html: t("讓自然的美，<br>留在物件裡。", "Keep the character<br><em>of nature.</em>") }} />
            <p className="body-copy">{l(care)}</p>
            <div className="care-principles">
              {principles.map(([hZh, hEn, pZh, pEn]) => (
                <article key={hEn}>
                  <h3>{t(hZh, hEn)}</h3>
                  <p>{t(pZh, pEn)}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
