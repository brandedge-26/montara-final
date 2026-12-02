"use client";

import { useApp } from "@/lib/state/AppContext";
import { collectionPath } from "@/lib/data/products";
import { ButtonLink } from "../LinkButtons";

export function HomeStacks() {
  const { t } = useApp();

  return (
    <section className="experience-stack house-chapters-stack">
      <article className="stack-panel">
        <img className="stack-back" src="/assets/quiet-home.webp" alt={t("白色居家生活空間概念", "White home living concept")} loading="lazy" />
        <div className="stack-copy">
          <p className="eyebrow">04 / HOME IS A FEELING</p>
          <h2 dangerouslySetInnerHTML={{ __html: t("從物件，<br>到生活的樣貌。", "From an object.<br>To <em>a way of living.</em>") }} />
          <p>
            {t(
              "燭台、礦石碗、靜心與居家禮盒。讓空間，慢慢有自己的節奏。",
              "Candle holders, mineral bowls, meditation objects and home ritual boxes. A considered perspective on the spaces we live in.",
            )}
          </p>
          <ButtonLink href={collectionPath("home")}>{t("探索居家系列", "Discover home & décor")}</ButtonLink>
        </div>
        <span className="stack-number">THE WORLD OF MONTARA / HOME</span>
      </article>
      <article className="stack-panel">
        <img className="stack-back" src="/assets/culinary-scene.webp" alt={t("料理與分享的餐桌概念", "Culinary and shared table concept")} loading="lazy" />
        <div className="stack-copy">
          <p className="eyebrow">05 / TASTE, TEXTURE, TOGETHERNESS</p>
          <h2 dangerouslySetInnerHTML={{ __html: t("為餐桌，<br>添一份用心。", "A different<br><em>kind of table.</em>") }} />
          <p>
            {t(
              "從調味到盛食，從料理板到燒烤套組。為分享的片刻，構思更多可能。",
              "From seasoning to serving. Cooking plates and BBQ collections, for moments made to share.",
            )}
          </p>
          <ButtonLink href={collectionPath("cooking")}>{t("探索料理與燒烤", "Explore cooking & BBQ")}</ButtonLink>
        </div>
        <span className="stack-number">THE WORLD OF MONTARA / TABLE</span>
      </article>
    </section>
  );
}
