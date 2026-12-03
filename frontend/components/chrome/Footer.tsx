"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { collectionPath } from "@/lib/data/products";
import { ButtonLink, ArrowLink } from "../LinkButtons";

export function Footer() {
  const { t, currency, openOverlay } = useApp();

  const columns: [string, [string, string][]][] = [
    [
      "SHOP",
      [
        ["/shop", t("所有物件", "All objects")],
        ["/gifts", t("精選禮遇", "The gift edit")],
        [collectionPath("bags"), t("女士包袋", "Ladies bags")],
        [collectionPath("shilajit"), t("喜來芝", "Shilajit")],
        [collectionPath("honey"), t("蜂蜜", "Honey")],
        ["/ritual-builder", t("打造我的儀式", "Build a ritual")],
        ["/compare", t("物件比較", "Compare objects")],
      ],
    ],
    [
      "WELLNESS",
      [
        ["/wellness", t("礦物生活", "Mineral living")],
        ["/ritual-finder", t("尋找我的儀式", "Find my ritual")],
        ["/mineral-lab", t("3D 礦物研究", "The mineral lab")],
        ["/tv", "MONTARA TV"],
      ],
    ],
    [
      "DISCOVER",
      [
        ["/story", t("品牌故事", "Our story")],
        ["/journal", t("生活誌", "The journal")],
        ["/support/care", t("產品養護", "Object care")],
        ["/support/faq", t("常見問題", "Common questions")],
      ],
    ],
    [
      "PROFESSIONAL",
      [
        ["/business", "SPA & Hotel"],
        ["/business/salt-walls", t("鹽牆與空間", "Salt walls & spaces")],
        ["/business/oem", "OEM / Private label"],
        ["/support/contact", t("聯絡我們", "Contact")],
      ],
    ],
  ];

  return (
    <footer id="footer" className="site-footer">
      <section className="footer-news">
        <div>
          <p className="eyebrow">THE RITUAL CONTINUES</p>
          <h2
            dangerouslySetInnerHTML={{
              __html: t(
                "生活，值得細緻以待。",
                "A little more<br><em>intention.</em>",
                "日常に、<em>丁寧さを。</em>",
                "일상에 <em>정성을.</em>",
              ),
            }}
          />
        </div>
        <div>
          <p>
            {t(
              "礦物靈感、日常儀式與新系列。",
              "Mineral inspiration, everyday rituals and future collections.",
              "ミネラルのインスピレーションと日々のリチュアル。",
              "미네랄 영감과 일상의 리추얼.",
            )}
          </p>
          <div className="footer-next-steps">
            <ButtonLink href="/shop">{t("探索全部系列", "Explore the collection")}</ButtonLink>
            <ArrowLink href="/business">{t("討論專業合作", "Plan a professional project")}</ArrowLink>
          </div>
          <small>
            {t(
              "目前為系列預覽。商品規格、售價與訂購資訊待正式發布。",
              "Collection preview. Approved specifications, pricing and ordering will be added at launch.",
            )}
          </small>
        </div>
      </section>
      <div className="footer-columns">
        <div>
          <Link href="/" className="wordmark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="MONTARA" style={{ height: 64, width: "auto", display: "block" }} />
          </Link>
          <p className="footer-tag">
            For the body.
            <br />
            For the home.
            <br />
            <em>For the everyday.</em>
          </p>
          <h3 style={{ marginTop: 28 }}>{t("聯絡資訊", "Contact")}</h3>
          <address style={{ fontStyle: "normal", fontSize: 13, lineHeight: 1.6, color: "#686868" }}>
            {t("聚鑫山珍科技有限公司", "NANYA MINERAL TECH CO., LTD.")}
            <br />
            No.5-3F, 99 Zhongqing Road,
            <br />
            He&apos;anli, Xitun District,
            <br />
            Taichung City 407, Taiwan ROC
          </address>
        </div>
        {columns.map(([heading, items]) => (
          <div key={heading}>
            <h3>{heading}</h3>
            {items.map(([url, label]) => (
              <Link key={url} href={url}>
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="footer-meta">
        <span>© 2026 MONTARA™</span>
        <button type="button" onClick={() => openOverlay("locale")}>
          TAIWAN / {currency}
        </button>
        <div>
          <Link href="/support/shipping">{t("配送與退換", "Shipping & returns")}</Link>
          <Link href="/support/privacy">{t("隱私", "Privacy")}</Link>
          <Link href="/support/terms">{t("條款", "Terms")}</Link>
          <Link href="/studio">{t("品牌工作室", "Brand studio")}</Link>
        </div>
      </div>
      <p className="preview-note">
        {t(
          "系列體驗預覽 · 包袋照片參考現有商品；其餘為概念影像。尚未開放訂購。",
          "Collection preview · Bags reference current catalog photos; other imagery is conceptual. Orders are not open.",
          "コレクションプレビュー・バッグ写真は既存の商品を参照し、他の画像はコンセプトです。ご注文は準備中です。",
          "컬렉션 프리뷰 · 가방 사진은 기존 상품을 참고했으며 다른 이미지는 콘셉트입니다. 주문은 아직 시작되지 않았습니다.",
        )}{" "}
        {t(
          "收藏與儀式儲存於此瀏覽器。",
          "Selections and rituals are saved in this browser.",
          "選択したアイテムはこのブラウザに保存されます。",
          "선택 항목은 이 브라우저에 저장됩니다.",
        )}
      </p>
      {/* <div className="footer-word" aria-hidden="true">
        MONTARA
      </div> */}
    </footer>
  );
}
