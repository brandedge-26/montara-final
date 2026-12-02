"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useApp } from "@/lib/state/AppContext";

export function PageTop({
  small,
  title,
  desc,
  extra,
}: {
  small: string;
  title: string;
  desc?: string;
  extra?: ReactNode;
}) {
  const { t } = useApp();
  return (
    <section className="page-heading">
      <div className="page-heading-top">
        <Link href="/">{t("首頁", "Home", "ホーム", "홈")}</Link>
        <span>/</span>
        <span>{small}</span>
      </div>
      <div className="page-heading-grid">
        <div>
          <p className="eyebrow">{small}</p>
          <h1 dangerouslySetInnerHTML={{ __html: title }} />
        </div>
        <div className="page-heading-side">
          {desc && <p className="body-copy">{desc}</p>}
          {extra}
        </div>
      </div>
    </section>
  );
}
