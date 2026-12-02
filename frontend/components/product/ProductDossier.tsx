"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useSaved } from "@/lib/hooks/useSaved";
import {
  products,
  findProduct,
  productPath,
  collectionFor,
  collectionPath,
  collectionDescription,
  careByCategory,
  care,
  type Product,
} from "@/lib/data/products";
import { formatPrice } from "@/lib/commerce";
import { Icon } from "../Icons";
import { ArrowLink, ButtonLink } from "../LinkButtons";
import { SectionHead } from "../SectionHead";
import { ProductImage } from "../ProductImage";
import { ProductGrid } from "../ProductCard";
import { ReviewsSection } from "../reviews/ReviewsSection";

const stripWeight = (en: string) => en.replace(/\d+(?:\.\d+)?\s*(kg|g)/gi, "").trim();

export function ProductDossier({ product }: { product: Product }) {
  const p = product;
  const { t, l, name, compare, toggleCompare, addBag, addRecent, copyText } = useApp();
  const { isSaved, toggle: toggleSaved } = useSaved(p, name(p));
  const [quantity, setQuantity] = useState(1);
  const [inspectMode, setInspectMode] = useState<"object" | "detail">("object");
  const [zoom, setZoom] = useState(1);

  // Reset the local inspection UI when navigating to a different product,
  // following React's "adjust state during render" recipe instead of an effect.
  const [trackedId, setTrackedId] = useState(p.id);
  if (p.id !== trackedId) {
    setTrackedId(p.id);
    setQuantity(1);
    setInspectMode("object");
    setZoom(1);
  }

  useEffect(() => {
    addRecent(p.id);
  }, [p.id, addRecent]);

  const c = collectionFor(p.category);
  const variants = products.filter((x) => x.category === p.category && stripWeight(x.en) === stripWeight(p.en));
  const related = products.filter((x) => x.id !== p.id && (x.category === p.category || (p.category === "bath" && ["massage", "home"].includes(x.category)))).slice(0, 4);
  const companions = related.length ? related : [69, 70, 62, 5, 27].filter((id) => id !== p.id).map((id) => findProduct(id)).filter((x): x is Product => Boolean(x)).slice(0, 4);

  const familyCaption = p.imageStatus === "reference"
    ? t("MONTARA 現有系列產品照片 / " + l(c), "CURRENT COLLECTION PRODUCT PHOTO / " + l(c))
    : t("概念材質影像 / " + l(c), "CONCEPT MATERIAL IMAGE / " + l(c), "コンセプト素材画像 / " + l(c), "콘셉트 소재 이미지 / " + l(c));

  const previewNote = p.imageStatus === "reference"
    ? t(
        "包袋照片參考 MONTARA 現有網站。實際材質、規格、售價與庫存以核准商品資料為準；本預覽尚未開放訂購。",
        "Bag photos reference the current Montara storefront. Approved materials, specifications, pricing and stock are required; this preview does not accept orders.",
      )
    : p.id > 60
      ? t(
          "此為系列體驗預覽，蜂蜜與喜來芝影像為概念示意。實際成分、產地、規格、檢驗、使用方式與定價須由品牌確認；尚未開放訂購。",
          "This collection preview uses concept imagery for honey and shilajit. Ingredients, origin, specifications, testing, directions and pricing require brand approval; ordering is not open.",
        )
      : t(
          "這是品牌與物件體驗預覽。影像呈現系列材質方向；實際產品、規格、使用說明與定價須於正式開店時確認。尚未接受訂購。",
          "This is a brand and object experience preview. Imagery illustrates a material direction. Actual products, specifications, use instructions and pricing require approval at launch. Ordering is not open.",
        );

  const setZoomClamped = (v: number) => setZoom(Math.min(3, Math.max(1, v)));

  return (
    <>
      <section className="product-dossier" data-category={p.category}>
        <div className="dossier-breadcrumb">
          <Link href={collectionPath(p.category)} className="back-link">
            {t("回到系列", "Back to collection")}
          </Link>
          <Icon id="arrow" />
          <span>{l(c)}</span>
          <span>/</span>
          <span>{p.sku}</span>
        </div>
        <div className="dossier-grid">
          <div className="dossier-visual">
            <div className="dossier-image" id="dossier-image">
              <ProductImage p={p} className="product-main-image" style={{ transform: `scale(${zoom})` }} />
            </div>
            <span className="dossier-image-caption">{familyCaption}</span>
            <div className="inspection-controls">
              <button type="button" className={inspectMode === "object" ? "active" : ""} onClick={() => { setInspectMode("object"); setZoom(1); }}>
                {t("物件", "Object", "オブジェ", "오브제")}
              </button>
              <button type="button" className={inspectMode === "detail" ? "active" : ""} onClick={() => { setInspectMode("detail"); setZoom(1.8); }}>
                {t("細節裁切", "Detail crop", "ディテール", "디테일")}
              </button>
              <button type="button" className="icon-button" aria-label="Zoom out" onClick={() => setZoomClamped(zoom - 0.2)}>
                <Icon id="minus" />
              </button>
              <button type="button" className="icon-button" aria-label="Zoom in" onClick={() => setZoomClamped(zoom + 0.2)}>
                <Icon id="plus" />
              </button>
              <button type="button" className="icon-button" aria-label="Reset image" onClick={() => { setInspectMode("object"); setZoom(1); }}>
                <Icon id="rotate" />
              </button>
            </div>
            {p.id <= 60 && (
              <ArrowLink href={`/mineral-lab?mode=${{ bath: "bath", home: "home" }[p.category] || "mineral"}`}>
                {t("探索 3D 礦物材質", "Explore the mineral in 3D")}
              </ArrowLink>
            )}
          </div>
          <div className="dossier-copy">
            <p className="eyebrow">{l(c).toUpperCase()} / MONTARA OBJECT {String(p.id).padStart(2, "0")}</p>
            <h1>{name(p)}</h1>
            <p className="product-en-name">{p.en}</p>
            {typeof p.price === "number" && (
              <p style={{ fontFamily: "var(--serif)", fontSize: 28, margin: "6px 0 18px", color: "var(--ink)" }}>
                {formatPrice(p.price)}
              </p>
            )}
            <p className="dossier-description">{l(collectionDescription[p.category] || { en: "A considered mineral object for everyday living.", zh: "為細緻日常而構思的天然礦物物件。" })}</p>
            <div className="object-status">
              <span className="status-dot" />
              {t("私人系列預覽", "Private collection preview", "プライベートコレクション", "프라이빗 컬렉션 프리뷰")}
            </div>
            {variants.length > 1 && (
              <fieldset className="variant-selector">
                <legend>{t("選擇規格", "Choose format", "形式を選ぶ", "형태 선택")}</legend>
                {variants.map((v) => (
                  <Link key={v.id} href={productPath(v)} className={v.id === p.id ? "active" : ""}>
                    {v.format || name(v)}
                  </Link>
                ))}
              </fieldset>
            )}
            <dl className="dossier-facts">
              <dt>{t("系列", "Collection")}</dt>
              <dd>{l(c)}</dd>
              <dt>{t("標示形式", "Named format")}</dt>
              <dd>{p.format || t(p.professional ? "專業空間概念" : p.kind === "set" ? "儀式套組" : "系列物件", p.professional ? "Professional concept" : p.kind === "set" ? "Ritual set" : "Collection object")}</dd>
              <dt>{t("定價", "Pricing")}</dt>
              <dd>{typeof p.price === "number" ? formatPrice(p.price) : t("於正式開店時公布", "To be introduced at launch")}</dd>
            </dl>
            <div className="dossier-add">
              <div className="quantity">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                  <Icon id="minus" />
                </button>
                <output>{quantity}</output>
                <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))}>
                  <Icon id="plus" />
                </button>
              </div>
              <button type="button" className="button" onClick={() => addBag(p.id, quantity)}>
                <span>{p.professional ? t("加入我的專案", "Add to my brief") : t("加入我的選擇", "Add to my selection")}</span>
                <Icon id="plus" />
              </button>
            </div>
            <div className="dossier-actions">
              <button type="button" aria-pressed={isSaved} onClick={() => toggleSaved()}>
                <Icon id="heart" />
                {t("收藏物件", "Save object")}
              </button>
              <button type="button" aria-pressed={compare.includes(p.id)} onClick={() => toggleCompare(p.id)}>
                <Icon id="compare" />
                {t("比較物件", "Compare")}
              </button>
              <button type="button" onClick={() => copyText(location.href)}>
                <Icon id="arrow" />
                {t("分享", "Share")}
              </button>
            </div>
            <div className="dossier-accordions">
              <details open>
                <summary>{p.id > 60 ? t("系列與設計", "Collection & design") : t("MONTARA 儀式", "The MONTARA ritual")}</summary>
                <p>
                  {l(c?.lead)}{" "}
                  {p.id > 60
                    ? t("了解這件物件的設計方向；正式資訊以品牌核准資料為準。", "Explore this design direction. Final details follow merchant-approved information.")
                    : t("從認識用途、欣賞自然紋理開始，慢慢找到物件在日常中的位置。", "Begin with its intended purpose and the character of natural mineral. Find a considered place for the object in your everyday.")}
                </p>
              </details>
              <details>
                <summary>{t("材質與養護", "Material & care")}</summary>
                <p>{l(careByCategory[p.category] || care)}</p>
              </details>
              <details>
                <summary>{t("系列預覽說明", "About this collection preview")}</summary>
                <p>{previewNote}</p>
              </details>
            </div>
          </div>
        </div>
      </section>
      <section className="object-story section">
        <div>
          <p className="eyebrow">THE OBJECT IN YOUR EVERYDAY</p>
          <h2
            dangerouslySetInnerHTML={{
              __html: p.id > 60
                ? t("為你的日常，<br>找到好選擇。", "A considered choice.<br><em>For every day.</em>")
                : t("讓物件，<br>走進你的儀式。", "An object.<br><em>Your own ritual.</em>"),
            }}
          />
        </div>
        <div>
          <p className="body-copy">
            {p.professional
              ? t("將這件礦物概念加入專案，從應用、空間與材質偏好開始構思。", "Add this mineral concept to a project, beginning with application, space and material preferences.")
              : p.id > 60
                ? t("探索同系列款式，將喜歡的物件保留到你的選擇清單。", "Explore the collection and save the pieces you like to your selection.")
                : t("將喜歡的物件放在一起，探索它們各自的用途。為你的片刻，命名一份專屬選擇。", "Bring considered objects together, each with its own purpose. Name a selection for your moment.")}
          </p>
          <ButtonLink href={p.professional ? `/business/salt-walls?object=${p.id}` : p.id > 60 ? collectionPath(p.category) : `/ritual-builder?items=${p.id}`}>
            {p.professional ? t("開啟專案研究", "Begin a project study") : p.id > 60 ? t("探索同系列", "Explore the collection") : t("以此打造我的儀式", "Compose a ritual with this")}
          </ButtonLink>
        </div>
      </section>
      <ReviewsSection productHref={productPath(p)} />
      <section className="section">
        <SectionHead small="IN GOOD COMPANY" title={t("繼續你的探索。", "Continue the<br><em>conversation.</em>")} href={collectionPath(p.category)} label={t("探索系列", "Explore collection")} />
        <div className="object-grid">
          <ProductGrid list={companions} />
        </div>
      </section>
      <div className="mobile-product-action">
        <span>{name(p)}</span>
        <button type="button" className="button" onClick={() => addBag(p.id, quantity)}>
          {t("加入選擇", "Select")}
          <Icon id="plus" />
        </button>
      </div>
    </>
  );
}
