"use client";

import { useApp } from "@/lib/state/AppContext";
import { faq } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { ArrowLink } from "@/components/LinkButtons";
import { Icon } from "@/components/Icons";

export default function SupportFaqPage() {
  const { t, l } = useApp();
  return (
    <>
      <PageTop small="MONTARA ASSISTANCE" title={t("常見問題", "Common questions")} />
      <section className="section support-section">
        <div className="faq-layout">
          <aside>
            <p className="eyebrow">A LITTLE MORE TO KNOW</p>
            <p>{t("從物件用途，到如何保留你的選擇。", "From an object’s purpose to keeping your selections.")}</p>
            <ArrowLink href="/support/contact">{t("仍有問題？", "Still have a question?")}</ArrowLink>
          </aside>
          <div className="faq-accordions">
            {faq.map((f, i) => (
              <details key={i}>
                <summary>
                  {l(f.q)}
                  <Icon id="plus" />
                </summary>
                <p>{l(f.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
