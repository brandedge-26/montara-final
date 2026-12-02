"use client";

import { useApp } from "@/lib/state/AppContext";
import { ButtonLink, ArrowLink } from "../LinkButtons";

export function ProfessionalFeature() {
  const { t } = useApp();

  return (
    <section className="business-feature house-professional">
      <img src="/assets/spa-architecture.webp" alt={t("飯店與 SPA 建築概念", "Hospitality and SPA architectural concept")} loading="lazy" />
      <div className="business-feature-copy">
        <p className="eyebrow">MONTARA PROFESSIONAL / A LARGER VISION</p>
        <h2 dangerouslySetInnerHTML={{ __html: t("一個想法。<br>一整個空間。", "An idea.<br><em>An entire experience.</em>") }} />
        <p>
          {t(
            "為 SPA、飯店、餐飲、建築與品牌客製，構思完整的礦物生活體驗。",
            "From hospitality and professional SPA to restaurants, architecture and private label. Think beyond the individual object.",
          )}
        </p>
        <div>
          <ButtonLink href="/business">{t("探索專業合作", "Explore professional")}</ButtonLink>
          <ArrowLink href="/business/salt-walls">{t("設計我的空間研究", "Design a spatial study")}</ArrowLink>
        </div>
      </div>
      <span className="professional-concept-label">{t("建築概念示意", "ARCHITECTURAL CONCEPT")}</span>
    </section>
  );
}
