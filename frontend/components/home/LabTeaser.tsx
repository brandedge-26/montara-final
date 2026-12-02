"use client";

import { useApp } from "@/lib/state/AppContext";
import { ArrowLink } from "../LinkButtons";
import { LabPreview } from "../LabPreview";

export function LabTeaser() {
  const { t } = useApp();

  return (
    <section className="section lab-section house-material-lab">
      <div className="lab-copy reveal">
        <p className="eyebrow">06 / THE MATERIAL ATELIER</p>
        <h2 dangerouslySetInnerHTML={{ __html: t("觸感與形態，<br>另一個維度。", "Material.<br>In <em>another dimension.</em>") }} />
        <p className="body-copy">
          {t(
            "旋轉、靠近、分解觀察。從材質研究，到日常物件，探索設計如何有了形態。",
            "Orbit, zoom and pull the study apart. Explore material through form, light and a different point of view.",
          )}
        </p>
        <ArrowLink href="/mineral-lab">{t("進入互動 3D 研究", "Enter the interactive 3D study")}</ArrowLink>
      </div>
      <LabPreview small />
    </section>
  );
}
