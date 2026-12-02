"use client";

import { useApp } from "@/lib/state/AppContext";
import { PageTop } from "../PageTop";
import { ArrowLink } from "../LinkButtons";
import { BriefForm } from "./BriefForm";

export function BriefView() {
  const { t } = useApp();
  return (
    <>
      <PageTop
        small="THE PROJECT BRIEF"
        title={t("把想法，<br>整理成清楚的提案。", "A clear brief.<br><em>A considered beginning.</em>")}
        desc={t("在這裡整理需求，為下一場對話做好準備。", "Collect your thoughts here, ready for the next conversation.")}
      />
      <section className="section brief-layout">
        <BriefForm />
        <aside className="brief-aside">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/bricks.webp" alt="" loading="lazy" />
          <h3>{t("每個空間，都有自己的節奏。", "Every space has its own rhythm.")}</h3>
          <p>{t("用途、材質、光線與細節。從你在乎的事情開始。", "Purpose, material, light and detail. Begin with what matters to you.")}</p>
          <ArrowLink href="/business/salt-walls">{t("回到空間光影研究", "Return to the light study")}</ArrowLink>
        </aside>
      </section>
    </>
  );
}
