"use client";

import { useState } from "react";
import { useApp } from "@/lib/state/AppContext";
import { PageTop } from "@/components/PageTop";
import { Icon } from "@/components/Icons";

const TOPICS: [string, string][] = [
  ["顧客服務", "Customer service"],
  ["合作提案", "Collaboration"],
  ["媒體詢問", "Media"],
  ["產品問題", "Product question"],
];

export default function SupportContactPage() {
  const { t, copyText } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0][1]);
  const [message, setMessage] = useState("");

  const copyDraft = () => {
    const draft = [
      `MONTARA — ${t("聯絡草稿", "Contact draft")}`,
      `${t("姓名", "Name")}: ${name || "—"}`,
      `${t("電子郵件", "Email")}: ${email || "—"}`,
      `${t("主旨", "Topic")}: ${topic}`,
      "",
      message || "—",
    ].join("\n");
    copyText(draft);
  };

  return (
    <>
      <PageTop small="MONTARA ASSISTANCE" title={t("聯絡 MONTARA", "Contact MONTARA")} />
      <section className="section support-section">
        <div className="contact-layout">
          <div>
            <h2>{t("從一場對話開始。", "Begin a conversation.")}</h2>
            <p className="body-copy">
              {t(
                "整理顧客服務、合作、媒體或產品問題。此預覽提供可下載的需求草稿，尚未傳送訊息。",
                "Prepare a note for customer service, collaborations, media or product questions. This preview creates a downloadable draft and does not send a message.",
              )}
            </p>
            <dl className="dossier-facts">
              <dt>{t("公司名稱", "Company")}</dt>
              <dd>{t("聚鑫山珍科技有限公司", "NANYA MINERAL TECH CO., LTD.")}</dd>
              <dt>{t("登記地址", "Registered address")}</dt>
              <dd>No.5-3F, 99 Zhongqing Road, He&apos;anli, Xitun District, Taichung City 407, Taiwan ROC</dd>
            </dl>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              copyDraft();
            }}
          >
            <label>
              {t("姓名", "Name")}
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              {t("電子郵件", "Email")}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              {t("主旨", "Topic")}
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {TOPICS.map(([zh, en]) => (
                  <option key={en} value={en}>
                    {t(zh, en)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("訊息", "Message")}
              <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
            </label>
            <button type="submit" className="button">
              <span>{t("複製我的草稿", "Copy my draft")}</span>
              <Icon id="download" />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
