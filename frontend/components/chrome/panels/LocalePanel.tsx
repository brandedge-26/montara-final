"use client";

import { useState } from "react";
import { useApp, type Currency, type Lang } from "@/lib/state/AppContext";
import { Icon } from "../../Icons";

const LANGUAGES: [Lang, string][] = [
  ["zh", "繁體中文"],
  ["en", "English"],
  ["ja", "日本語"],
  ["ko", "한국어"],
];

const CURRENCIES: Currency[] = ["TWD", "USD", "JPY", "KRW", "EUR"];

export function LocalePanel() {
  const { lang, currency, t, setLocale, closeOverlay } = useApp();
  const [pendingLang, setPendingLang] = useState<Lang>(lang);
  const [pendingCurrency, setPendingCurrency] = useState<Currency>(currency);

  return (
    <>
      <p className="eyebrow">YOUR MONTARA PERSPECTIVE</p>
      <h2
        dangerouslySetInnerHTML={{
          __html: t("選擇你的語言。", "Your language.<br>Your perspective.", "言語を選ぶ。", "언어를 선택하세요."),
        }}
      />
      <form
        id="locale-form"
        onSubmit={(e) => {
          e.preventDefault();
          setLocale(pendingLang, pendingCurrency);
          closeOverlay();
        }}
      >
        <fieldset className="locale-languages">
          <legend>{t("語言", "Language", "言語", "언어")}</legend>
          {LANGUAGES.map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="language"
                value={value}
                checked={pendingLang === value}
                onChange={() => setPendingLang(value)}
              />
              <span>{label}</span>
              <Icon id="check" />
            </label>
          ))}
        </fieldset>
        <label className="locale-currency">
          {t("偏好幣別", "Preferred currency", "希望通貨", "선호 통화")}
          <select value={pendingCurrency} onChange={(e) => setPendingCurrency(e.target.value as Currency)}>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <p className="micro-note">
          {t(
            "偏好將保留在此瀏覽器。正式售價與可用市場將在開放訂購時確認。",
            "Preferences stay in this browser. Live pricing and available markets will be confirmed when ordering opens.",
            "設定はこのブラウザに保存されます。販売価格と対象地域は発売時にご案内します。",
            "환경설정은 이 브라우저에 저장됩니다. 판매 가격과 가능 지역은 주문 시작 시 안내됩니다.",
          )}
        </p>
        <button className="button" type="submit">
          {t("保留我的選擇", "Keep my preferences", "設定を保存", "환경설정 저장")}
          <Icon id="arrow" />
        </button>
      </form>
    </>
  );
}
