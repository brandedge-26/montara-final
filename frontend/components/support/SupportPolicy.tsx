"use client";

import { useApp } from "@/lib/state/AppContext";
import { PageTop } from "@/components/PageTop";
import { ArrowLink } from "@/components/LinkButtons";
import { Icon } from "@/components/Icons";

export function SupportPolicy({
  small,
  title,
  heading,
  body,
  clearLocal = false,
}: {
  small: string;
  title: string;
  heading: string;
  body: string;
  clearLocal?: boolean;
}) {
  const { t, clearAll } = useApp();
  return (
    <>
      <PageTop small={small} title={title} />
      <section className="section support-section">
        <div className="support-reading">
          <h2>{heading}</h2>
          <p>{body}</p>
          {clearLocal ? (
            <button type="button" className="button button-secondary" onClick={() => clearAll()}>
              <span>{t("清除這個瀏覽器中的個人選擇", "Clear personal selections in this browser")}</span>
              <Icon id="close" />
            </button>
          ) : (
            <ArrowLink href="/shop">{t("探索礦物系列", "Explore the collection")}</ArrowLink>
          )}
        </div>
      </section>
    </>
  );
}
