"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { useApp } from "@/lib/state/AppContext";
import { Icon } from "../Icons";

type Unit = "m" | "cm" | "ft";
type Pattern = "running" | "stacked";

const UNIT_TO_M: Record<Unit, number> = { m: 1, cm: 0.01, ft: 0.3048 };

export function WallStudio({ sector }: { sector: string }) {
  const { t } = useApp();
  const router = useRouter();
  const [width, setWidth] = useState(3);
  const [height, setHeight] = useState(2);
  const [unit, setUnit] = useState<Unit>("m");
  const [pattern, setPattern] = useState<Pattern>("running");
  const [light, setLight] = useState(60);

  const factor = UNIT_TO_M[unit];
  const area = width * factor * (height * factor);
  const ratio = height > 0 ? width / height : 1.5;

  const buildBrief = () => {
    const params = new URLSearchParams({
      wall: "1",
      sector,
      w: String(width),
      h: String(height),
      u: unit,
      pattern,
      light: String(light),
    });
    router.push(`/business/brief?${params.toString()}`);
  };

  return (
    <section className="wall-studio section">
      <div className="wall-scene" id="wall-scene">
        <div className="wall-scene-top">
          <span>MONTARA / SPATIAL STUDY 001</span>
          <span>{t("示意研究", "SCHEMATIC STUDY")}</span>
        </div>
        <div className="room-floor" />
        <div className="room-side" />
        <div
          className={`salt-elevation ${pattern === "stacked" ? "stacked" : ""}`}
          id="salt-elevation"
          style={{ "--wall-ratio": ratio, "--wall-light": light / 100 } as CSSProperties}
        >
          <div className="salt-brick-grid">
            {Array.from({ length: 48 }, (_, i) => (
              <i key={i} style={{ "--n": i } as CSSProperties} />
            ))}
          </div>
          <span className="elevation-width" id="elevation-width">
            {width} {unit}
          </span>
          <span className="elevation-height" id="elevation-height">
            {height} {unit}
          </span>
        </div>
        <div className="wall-scene-caption">
          <span>MINERAL · LIGHT · ARCHITECTURE</span>
          <span id="wall-area-display">{area.toFixed(2)} m²</span>
        </div>
      </div>
      <aside className="wall-controls">
        <p className="eyebrow">DESIGN YOUR STARTING POINT</p>
        <h2>{t("從尺寸開始。", "Begin with dimensions.")}</h2>
        <div className="wall-inputs">
          <label>
            {t("寬度", "Width")}
            <input
              type="number"
              min={0.1}
              max={9999}
              step={0.1}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value) || 0)}
            />
          </label>
          <label>
            {t("高度", "Height")}
            <input
              type="number"
              min={0.1}
              max={9999}
              step={0.1}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value) || 0)}
            />
          </label>
          <label>
            {t("單位", "Unit")}
            <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
              <option value="m">m</option>
              <option value="cm">cm</option>
              <option value="ft">ft</option>
            </select>
          </label>
        </div>
        <div className="wall-area">
          <span>{t("牆面總面積", "Gross face area")}</span>
          <strong id="wall-area">{area.toFixed(2)} m²</strong>
          <small id="wall-formula">
            {width} × {height} {unit}
          </small>
        </div>
        <fieldset className="pattern-options">
          <legend>{t("排列方向", "Pattern direction")}</legend>
          <label>
            <input
              type="radio"
              name="wall-pattern"
              checked={pattern === "running"}
              onChange={() => setPattern("running")}
            />
            {t("交錯", "Running")}
          </label>
          <label>
            <input
              type="radio"
              name="wall-pattern"
              checked={pattern === "stacked"}
              onChange={() => setPattern("stacked")}
            />
            {t("對齊", "Stacked")}
          </label>
        </fieldset>
        <label className="range-control">
          {t("示意光線", "Illustrative illumination")}
          <span id="wall-light-value">{light}%</span>
          <input type="range" min={0} max={100} value={light} onChange={(e) => setLight(Number(e.target.value))} />
        </label>
        <p className="micro-note">
          {t(
            "總面積不含開口扣除。此研究不提供用料數量、報價或適用性判定。",
            "Gross area excludes opening deductions. This study does not calculate material quantities, cost or suitability.",
          )}
        </p>
        <button type="button" className="button" onClick={buildBrief}>
          {t("以此建立專案草稿", "Build a brief from this study")}
          <Icon id="arrow" />
        </button>
      </aside>
    </section>
  );
}
