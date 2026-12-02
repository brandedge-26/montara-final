"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useApp } from "@/lib/state/AppContext";
import { sectors, findProduct } from "@/lib/data/products";
import { Icon } from "../Icons";

interface WallContext {
  width: number;
  height: number;
  unit: string;
  pattern: string;
  light: number;
}

const UNIT_TO_M: Record<string, number> = { m: 1, cm: 0.01, ft: 0.3048 };

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function BriefForm() {
  const { t, l, bag, currency, copyText } = useApp();
  const [sectorId, setSectorId] = useState<string | null>(null);
  const [wall, setWall] = useState<WallContext | null>(null);
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    // One-time read of the browser's URL on mount — see ShopView.tsx for
    // the same pattern; keeps this route statically prerenderable.
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSectorId(params.get("sector"));
    if (params.get("wall") === "1") {
      setWall({
        width: Number(params.get("w")) || 3,
        height: Number(params.get("h")) || 2,
        unit: params.get("u") || "m",
        pattern: params.get("pattern") || "running",
        light: Number(params.get("light")) || 60,
      });
    }
  }, []);

  const sector = sectors.find((s) => s.id === sectorId);
  const factor = wall ? (UNIT_TO_M[wall.unit] ?? 1) : 1;
  const area = wall ? wall.width * factor * (wall.height * factor) : 0;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const chosenSector = sectors.find((s) => s.id === data.get("sector"));
    const fileInput = form.querySelector<HTMLInputElement>("#reference-files");
    const files = Array.from(fileInput?.files ?? []).map((f) => f.name);

    const lines = [
      "MONTARA — PROJECT BRIEF DRAFT",
      "Not sent. Reference files are listed by filename only.",
      "",
      `Project: ${chosenSector?.en || data.get("sector")}`,
      `Country/region: ${data.get("country") || ""}`,
      `Location/project: ${data.get("location") || ""}`,
      `Budget direction: ${data.get("budget") || ""} ${data.get("currency") || ""}`,
    ];
    if (wall) {
      lines.push(
        "",
        `Wall width: ${wall.width} ${wall.unit}`,
        `Wall height: ${wall.height} ${wall.unit}`,
        `Gross face area: ${area.toFixed(2)} m²`,
        `Schematic pattern: ${wall.pattern}`,
        `Illustrative illumination: ${wall.light}%`,
      );
    }
    const professionalBagItems = bag
      .map((item) => findProduct(item.id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p?.professional));
    if (professionalBagItems.length > 0) {
      lines.push("", "Selected professional concepts:", ...professionalBagItems.map((p) => `${p.sku} — ${p.en}`));
    }
    lines.push(
      "",
      `Name: ${data.get("name") || ""}`,
      `Email: ${data.get("email") || ""}`,
      `Company: ${data.get("company") || ""}`,
      "",
      "Project notes:",
      String(data.get("notes") || ""),
      "",
      "Reference filenames (files not attached):",
      ...files,
      "",
      "Schematic concept only. No quantities, pricing or suitability determination.",
    );
    setDraft(lines.join("\n"));
  };

  return (
    <form id="project-brief-form" className="project-form" onSubmit={handleSubmit}>
      <div className="form-section">
        <span>01</span>
        <div>
          <h2>{t("專案方向", "The project")}</h2>
          <div className="form-grid">
            <label>
              {t("合作類型", "Project type")}
              <select name="sector" defaultValue={sector?.id ?? sectors[0].id}>
                {sectors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {l(s)}
                  </option>
                ))}
                <option value="other">{t("其他專案", "Another project")}</option>
              </select>
            </label>
            <label>
              {t("國家 / 地區", "Country / region")}
              <input name="country" defaultValue="Taiwan" autoComplete="country-name" />
            </label>
            <label className="full">
              {t("地點 / 計畫名稱", "Location / project name")}
              <input name="location" placeholder={t("例如：台北飯店礦物空間", "e.g. A mineral space in Taipei")} />
            </label>
            <label>
              {t("預算方向（選填）", "Budget direction (optional)")}
              <input name="budget" placeholder={t("例如：待確認", "e.g. To be discussed")} />
            </label>
            <label>
              {t("偏好幣別", "Preferred currency")}
              <select name="currency" defaultValue={currency}>
                {["TWD", "USD", "JPY", "KRW", "EUR"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="full">
              {t("告訴我們你的想法", "Tell us about your project")}
              <textarea
                name="notes"
                rows={5}
                required
                placeholder={t(
                  "應用、材質偏好、時間或需要討論的方向。",
                  "Application, material preferences, timing or questions.",
                )}
                maxLength={4000}
              />
            </label>
          </div>
        </div>
      </div>
      {wall && (
        <div className="brief-wall-summary">
          <span>{t("來自空間光影研究", "FROM YOUR SPATIAL STUDY")}</span>
          <strong>
            {wall.width} × {wall.height} {wall.unit}
          </strong>
          <p>
            {area.toFixed(2)} m² · {wall.pattern} · {wall.light}% {t("示意光線", "illustrative illumination")}
          </p>
        </div>
      )}
      <div className="form-section">
        <span>02</span>
        <div>
          <h2>{t("聯絡資訊", "Contact details")}</h2>
          <div className="form-grid">
            <label>
              {t("姓名（選填）", "Name (optional)")}
              <input name="name" autoComplete="name" />
            </label>
            <label>
              {t("電子郵件（選填）", "Email (optional)")}
              <input name="email" type="email" autoComplete="email" />
            </label>
            <label className="full">
              {t("公司 / 品牌（選填）", "Company / brand (optional)")}
              <input name="company" autoComplete="organization" />
            </label>
            <label className="full file-field">
              {t("參考圖檔（僅記錄檔名）", "Reference files (filenames only)")}
              <input type="file" id="reference-files" multiple accept="image/*,.pdf,.dwg,.dxf" />
              <span>{t("選擇的檔案不會上傳或附加。", "Files are not uploaded or attached.")}</span>
            </label>
          </div>
        </div>
      </div>
      <div className="form-section form-submit">
        <span>03</span>
        <div>
          <h2>{t("保留這份想法。", "Keep the thought.")}</h2>
          <p className="body-copy">
            {t(
              "此表單只建立可下載的本機草稿，不會送出洽詢。",
              "This form prepares a local draft you can download. It does not send an inquiry.",
            )}
          </p>
          {!draft && (
            <button type="submit" className="button">
              {t("建立專案草稿", "Prepare project draft")}
              <Icon id="download" />
            </button>
          )}
          {draft && (
            <div id="brief-result" className="brief-success" role="status">
              <Icon id="check" />
              <h3>{t("草稿已準備好。", "Your draft is ready.")}</h3>
              <p>
                {t(
                  "尚未傳送。你可以下載並保留這份需求。",
                  "It has not been sent. Download and keep it for your project conversation.",
                )}
              </p>
              <button
                type="button"
                className="button"
                onClick={() => downloadText("MONTARA-Project-Brief.txt", draft)}
              >
                {t("下載專案草稿", "Download project brief")}
                <Icon id="download" />
              </button>
              <button type="button" className="text-link" onClick={() => copyText(draft)}>
                {t("複製內容", "Copy the text")}
                <Icon id="arrow" />
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
