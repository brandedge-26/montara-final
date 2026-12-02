"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { mountMineralLab, type MineralLabController, type MineralLabMode } from "@/lib/mineralLab";
import { Icon } from "./Icons";

/**
 * The interactive WebGL (Canvas2D-fallback) mineral study — a procedural
 * halite sculpture, not a scan of any specific product. Mounts lazily once
 * the canvas scrolls into view, matching the original site's own
 * IntersectionObserver-gated mount.
 */
export function LabPreview({
  small = false,
  mode = "mineral",
  onReady,
}: {
  small?: boolean;
  mode?: MineralLabMode;
  onReady?: (controller: MineralLabController) => void;
}) {
  const { t } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<MineralLabController | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (disposed || !entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        try {
          const controller = mountMineralLab(canvas, {
            mode,
            label: t(
              "互動 3D 礦物研究。拖曳旋轉、捲動縮放；方向鍵旋轉，正負鍵縮放。",
              "Interactive 3D mineral study. Drag to rotate, scroll to zoom; arrow keys rotate, plus and minus zoom.",
            ),
          });
          controllerRef.current = controller;
          onReady?.(controller);
        } catch {
          setFailed(true);
        }
      },
      { rootMargin: "150px" },
    );
    observer.observe(canvas);
    return () => {
      disposed = true;
      observer.disconnect();
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
    // Mount once; mode changes after that go through the imperative
    // controller (passed to onReady), exactly like the original.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) {
    return (
      <div className={`lab-view lab-fallback ${small ? "lab-small" : ""}`}>
        <div className="lab-orbit orbit-one" />
        <div className="lab-orbit orbit-two" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="lab-fallback-image" src="/assets/massage.webp" alt={t("礦物材質研究", "Mineral material study")} loading="lazy" />
        <span className="lab-coordinate">
          MATERIAL STUDY / HIMALAYAN MINERAL
          <br />
          FORM · TEXTURE · LIGHT
        </span>
      </div>
    );
  }

  return (
    <div className={`lab-view ${small ? "lab-small" : ""}`}>
      <div className="lab-orbit orbit-one" />
      <div className="lab-orbit orbit-two" />
      <canvas
        ref={canvasRef}
        className="mineral-lab-canvas"
        tabIndex={0}
        aria-label={t(
          "互動 3D 礦物研究。拖曳旋轉、捲動縮放；方向鍵旋轉，正負鍵縮放。",
          "Interactive 3D mineral study. Drag to rotate, scroll to zoom; arrow keys rotate, plus and minus zoom.",
        )}
      />
      <span className="lab-coordinate">
        MATERIAL STUDY / HIMALAYAN MINERAL
        <br />
        FORM · TEXTURE · LIGHT
      </span>
      <span className="lab-guide">{t("拖曳旋轉 · 捲動縮放", "DRAG TO ORBIT · SCROLL TO ZOOM")}</span>
      <div className="lab-tools">
        <button type="button" className="icon-button" aria-label="Zoom out" onClick={() => controllerRef.current?.zoomBy(0.89)}>
          <Icon id="minus" />
        </button>
        <button type="button" className="icon-button" aria-label="Zoom in" onClick={() => controllerRef.current?.zoomBy(1.12)}>
          <Icon id="plus" />
        </button>
        <button type="button" className="icon-button" aria-label="Reset 3D view" onClick={() => controllerRef.current?.reset()}>
          <Icon id="rotate" />
        </button>
      </div>
    </div>
  );
}
