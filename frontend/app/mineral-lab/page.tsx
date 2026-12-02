"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { PageTop } from "@/components/PageTop";
import { LabPreview } from "@/components/LabPreview";
import { ArrowLink } from "@/components/LinkButtons";
import { Icon } from "@/components/Icons";
import type { MineralLabController, MineralLabMode } from "@/lib/mineralLab";

const MODES: { id: MineralLabMode; number: string; zh: string; en: string }[] = [
  { id: "mineral", number: "01", zh: "原生礦物", en: "Raw mineral" },
  { id: "bath", number: "02", zh: "溫潤礦色", en: "Soft mineral" },
  { id: "home", number: "03", zh: "空間形態", en: "Spatial form" },
];

export default function MineralLabPage() {
  const { t } = useApp();
  const controllerRef = useRef<MineralLabController | null>(null);
  const [mode, setModeState] = useState<MineralLabMode>("mineral");
  const [exploded, setExploded] = useState(false);

  useEffect(() => {
    // One-time read of ?mode= on mount — ProductDossier links here as
    // /mineral-lab?mode=bath|home for bath/home-category products. Follows
    // ShopView's established pattern of reading the URL once after mount
    // instead of useSearchParams(), to keep this route statically
    // prerenderable.
    const requested = new URLSearchParams(window.location.search).get("mode");
    if (requested === "bath" || requested === "home") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setModeState(requested);
    }
  }, []);

  const selectMode = (next: MineralLabMode) => {
    setModeState(next);
    controllerRef.current?.setMode(next);
  };

  const toggleExploded = (checked: boolean) => {
    setExploded(checked);
    controllerRef.current?.setExploded(checked);
  };

  return (
    <>
      <PageTop
        small="THE MINERAL ATELIER"
        title={t("自然，<br>另一個維度。", "Nature, in<br><em>another dimension.</em>")}
        desc={t(
          "以真實 3D 幾何，觀察礦物的切面、層次與光線。這是一場材質研究，而非特定商品的尺寸模型。",
          "Explore cleavage, layers and light through real 3D geometry. A material study, rather than a dimensioned model of a manufactured product.",
        )}
      />
      <section className="mineral-lab-page">
        <div className="lab-page-stage">
          <LabPreview
            mode={mode}
            onReady={(controller) => {
              controllerRef.current = controller;
            }}
          />
        </div>
        <aside className="lab-control-panel">
          <p className="eyebrow">THE ELEMENT, EXPLORED</p>
          <h2>{t("改變你的視角。", "Change your perspective.")}</h2>
          <div className="lab-mode-list">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                data-lab-mode={m.id}
                className={mode === m.id ? "active" : ""}
                onClick={() => selectMode(m.id)}
              >
                <small>{m.number}</small>
                <span>{t(m.zh, m.en)}</span>
                <Icon id="arrow" />
              </button>
            ))}
          </div>
          <label className="toggle-control">
            <span>{t("分解觀察", "Exploded study")}</span>
            <input type="checkbox" checked={exploded} onChange={(e) => toggleExploded(e.target.checked)} />
            <i />
          </label>
          <div className="lab-instructions">
            <p>{t("拖曳或方向鍵：旋轉", "Drag or arrow keys: rotate")}</p>
            <p>{t("捲動、雙指或正負鍵：縮放", "Scroll, pinch or + / −: zoom")}</p>
            <p>{t("Home 鍵：重設視角", "Home key: reset view")}</p>
          </div>
          <ArrowLink href="/shop">{t("從材質，走進物件", "From mineral to object")}</ArrowLink>
        </aside>
      </section>
    </>
  );
}
