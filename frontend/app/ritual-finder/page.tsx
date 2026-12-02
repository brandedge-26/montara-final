"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { intentions, findProduct, type Product } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { ButtonLink } from "@/components/LinkButtons";
import { ProductGrid } from "@/components/ProductCard";
import { Icon } from "@/components/Icons";

type Scope = "single" | "ritual";
type Translate = (zh: string, en: string) => string;

function settingsFor(intentId: string, t: Translate): [string, string][] {
  if (intentId === "bath")
    return [
      ["bath", t("一場沐浴", "A full bath")],
      ["foot", t("足浴片刻", "A foot ritual")],
    ];
  if (["cooking", "bbq", "restaurant"].includes(intentId))
    return [
      ["table", t("料理與盛盤", "At the table")],
      ["grill", t("燒烤與戶外", "At the grill")],
    ];
  if (intentId === "gift")
    return [
      ["personal", t("送給一個人", "For one person")],
      ["group", t("企業與團體", "For a team")],
    ];
  if (["hotel", "spa"].includes(intentId))
    return [
      ["guest", t("賓客個人儀式", "Individual guest ritual")],
      ["space", t("共享礦物空間", "A shared mineral space")],
    ];
  return [
    ["evening", t("夜晚的片刻", "An evening moment")],
    ["everyday", t("日常的節奏", "An everyday rhythm")],
  ];
}

// Mirrors the original site's quizRecommendations() — a small set of
// hand-picked overrides on top of each intention's default product ids.
function recommend(intentId: string, settingId: string, scope: Scope): Product[] {
  const intent = intentions.find((i) => i.id === intentId) ?? intentions[0];
  let ids = [...intent.ids];
  if (intentId === "bath" && settingId === "foot") ids = [24, 25, 28];
  if (["cooking", "bbq", "restaurant"].includes(intentId) && settingId === "grill") ids = [13, 17, 18];
  if (intentId === "hotel" && settingId === "guest") ids = [46, 49, 41];
  if (["spa", "hotel"].includes(intentId) && settingId === "space") ids = [54, 56, 59];
  if (intentId === "gift" && settingId === "group") ids = [50, 49, 39];
  if (scope === "single") ids = ids.slice(0, 1);
  return ids.map(findProduct).filter((p): p is Product => Boolean(p));
}

export default function RitualFinderPage() {
  const { t, l } = useApp();
  const [step, setStep] = useState(0);
  const [intent, setIntent] = useState("bath");
  const [setting, setSetting] = useState("bath");
  const [scope, setScope] = useState<Scope>("ritual");

  useEffect(() => {
    // One-time read of ?intent= on mount — a legitimate external-system
    // sync (the URL), not derived state; see ShopView for the same
    // "read the URL once after mount" pattern used throughout this app.
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("intent");
    if (requested && intentions.some((i) => i.id === requested)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIntent(requested);
      setSetting(requested === "bath" ? "bath" : "evening");
    }
  }, []);

  const settings = settingsFor(intent, t);
  const steps = [
    t("此刻，你在尋找什麼？", "What are you looking for?"),
    t("這份儀式，發生在哪裡？", "Where does your ritual belong?"),
    t("你想如何開始？", "How would you like to begin?"),
  ];

  const chooseIntent = (id: string) => {
    setIntent(id);
    setSetting(settingsFor(id, t)[0][0]);
    setStep(1);
  };
  const chooseSetting = (id: string) => {
    setSetting(id);
    setStep(2);
  };
  const chooseScope = (id: Scope) => {
    setScope(id);
    setStep(3);
  };

  const selected = recommend(intent, setting, scope);
  const currentIntent = intentions.find((i) => i.id === intent);
  const settingLabel = settings.find(([id]) => id === setting)?.[1] ?? "";
  const resultIsProfessional = selected.some((p) => p.category === "professional");

  return (
    <>
      <PageTop
        small="THE RITUAL FINDER"
        title={t("你的片刻，<br>你的 MONTARA。", "Your moment.<br><em>Your MONTARA.</em>")}
        desc={t("依照你此刻的用途與心境，找到一份個人提案。", "A personal selection, shaped by your intention and setting.")}
      />
      <section className="quiz-section section">
        <div className="quiz-side">
          <div className="quiz-orb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/massage.webp" alt="" loading="lazy" />
          </div>
          <p>
            {t(
              "每件物件，各有用途。<br>讓選擇，從你的日常開始。",
              "Every object has its own purpose.<br>Let the selection begin with you.",
            )}
          </p>
          <div className="quiz-step-index">
            {["INTENTION", "SETTING", "COMPOSITION"].map((s, i) => (
              <span key={s} className={step >= i ? "done" : ""}>
                {String(i + 1).padStart(2, "0")} {s}
              </span>
            ))}
          </div>
        </div>
        <div className="quiz-shell">
          {step < 3 ? (
            <>
              <div className="quiz-progress">
                <span style={{ width: `${((step + 1) / 3) * 100}%` }} />
              </div>
              <p className="eyebrow">{String(step + 1).padStart(2, "0")} / 03</p>
              <h2>{steps[step]}</h2>
              {step === 0 ? (
                <div className="quiz-intents">
                  {intentions.map((i) => (
                    <button
                      key={i.id}
                      type="button"
                      className={intent === i.id ? "selected" : ""}
                      onClick={() => chooseIntent(i.id)}
                    >
                      <Icon id={i.icon} />
                      <span>{l(i)}</span>
                      <Icon id="arrow" />
                    </button>
                  ))}
                </div>
              ) : step === 1 ? (
                <div className="quiz-choice-grid">
                  {settings.map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={`quiz-choice ${setting === id ? "selected" : ""}`}
                      onClick={() => chooseSetting(id)}
                    >
                      <span>{label}</span>
                      <Icon id="arrow" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="quiz-choice-grid">
                  {(
                    [
                      ["single", t("從一件物件開始", "Begin with one object"), t("一份簡單、清楚的選擇。", "A simple, focused selection.")],
                      [
                        "ritual",
                        t("打造一份完整儀式", "Compose a complete ritual"),
                        t("探索各有用途、彼此相伴的物件。", "Explore objects with distinct, complementary purposes."),
                      ],
                    ] as [Scope, string, string][]
                  ).map(([id, label, desc]) => (
                    <button
                      key={id}
                      type="button"
                      className={`quiz-choice ${scope === id ? "selected" : ""}`}
                      onClick={() => chooseScope(id)}
                    >
                      <span>{label}</span>
                      <small>{desc}</small>
                      <Icon id="arrow" />
                    </button>
                  ))}
                </div>
              )}
              <div className="quiz-footer">
                {step > 0 ? (
                  <button type="button" className="text-link" onClick={() => setStep((s) => Math.max(0, s - 1))}>
                    <Icon id="arrow" className="reverse" />
                    {t("上一步", "Back")}
                  </button>
                ) : (
                  <span />
                )}
                <span>{t("你的選擇不會被傳送。", "Your choices stay here.")}</span>
              </div>
            </>
          ) : (
            <>
              <p className="eyebrow">YOUR MONTARA RITUAL</p>
              <h2 dangerouslySetInnerHTML={{ __html: t("與你的片刻，相合。", "A moment,<br><em>made yours.</em>") }} />
              <p className="body-copy">
                {t("依照", "Selected for")} <strong>{l(currentIntent)}</strong> · {settingLabel} ·{" "}
                {scope === "single" ? t("單件物件", "one considered object") : t("完整儀式", "a composed ritual")}
              </p>
              <div className="quiz-result-objects object-grid">
                <ProductGrid list={selected} compact />
              </div>
              <div className="quiz-result-actions">
                <ButtonLink
                  href={
                    resultIsProfessional
                      ? `/business/salt-walls?sector=${intent}`
                      : `/ritual-builder?items=${selected.map((p) => p.id).join(",")}`
                  }
                >
                  {resultIsProfessional ? t("以此開啟專案", "Begin a project with this") : t("編輯我的儀式", "Make this ritual my own")}
                </ButtonLink>
                <button type="button" className="text-link" onClick={() => setStep(0)}>
                  {t("重新探索", "Begin again")}
                  <Icon id="rotate" />
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
