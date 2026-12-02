"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { collections, collectionPath, findProduct } from "@/lib/data/products";
import { Icon } from "../Icons";
import { ArrowLink } from "../LinkButtons";
import { NicheArchitecture } from "../NicheArchitecture";
import { ProductImage } from "../ProductImage";

const rangeOrder = ["bath", "massage", "home", "food", "cooking", "shilajit", "honey", "bags", "gift"];
const categoryObjects: Record<string, number> = { bath: 27, massage: 34, home: 42, food: 5, cooking: 11, shilajit: 69, honey: 70, bags: 62, gift: 50 };
const categoryCaptions: Record<string, { en: string; zh: string }> = {
  bath: { en: "Body polish · Bath · Cleansing", zh: "身體護理・沐浴・潔膚" },
  massage: { en: "Massage stones · Professional SPA", zh: "按摩石・居家與專業 SPA" },
  home: { en: "Décor · Candle holders · Meditation", zh: "擺飾・燭台・靜心" },
  food: { en: "Seasoning · Grinders · Culinary salt", zh: "調味・研磨罐・餐桌" },
  cooking: { en: "Cooking plates · Serving · BBQ", zh: "料理板・盛食・燒烤" },
  shilajit: { en: "Resin · Collection preview", zh: "樹脂・系列預覽" },
  honey: { en: "Honey · Collection preview", zh: "蜂蜜・系列預覽" },
  bags: { en: "Canvas · Crossbody · Jute totes", zh: "帆布・斜背・黃麻托特包" },
  gift: { en: "Ritual boxes · Considered gestures", zh: "儀式禮盒・用心禮遇" },
};

export function CollectionHall() {
  const { t, l } = useApp();

  return (
    <section className="section house-collections" id="house-collections">
      <div className="house-section-heading">
        <div>
          <p className="eyebrow">01 / THE COLLECTION GALLERY</p>
          <h2 dangerouslySetInnerHTML={{ __html: t("一整個世界，<br>為你的日常。", "An entire world.<br><em>For your everyday.</em>") }} />
        </div>
        <div>
          <p
            dangerouslySetInnerHTML={{
              __html: t(
                "從身體護理、居家與料理，到喜來芝、蜂蜜與女士包袋。<br>選擇你的系列，找到屬於自己的日常。",
                "Explore care, home, the table, shilajit, honey and ladies bags.<br>Choose a collection and discover your everyday.",
              ),
            }}
          />
          <ArrowLink href="/shop">{t("探索所有 70 款物件", "Explore all 70 objects")}</ArrowLink>
        </div>
      </div>
      <div className="collection-hall">
        {rangeOrder.map((id, i) => {
          const c = collections.find((x) => x.id === id);
          const p = findProduct(categoryObjects[id]);
          if (!c || !p) return null;
          return (
            <Link key={id} href={collectionPath(id)} className="collection-vault" data-collection={id} tabIndex={0}>
              <div className="vault-stage">
                <NicheArchitecture />
                <span className="vault-topline">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <small>MONTARA / {c.verb.toUpperCase()}</small>
                </span>
                <div className="vault-object">
                  <ProductImage p={p} />
                </div>
                <div className="vault-floor-label">
                  <span>{l(c)}</span>
                  <Icon id="arrow" />
                </div>
                <span className="vault-light-caption">{t("選擇 · 靠近 · 探索", "SELECT · COME CLOSER · EXPLORE")}</span>
              </div>
              <div className="vault-description">
                <h3>{l(c)}</h3>
                <p>{l(categoryCaptions[id])}</p>
                <small>
                  {String(c.ids.length).padStart(2, "0")} {t("款精選概念", "CONSIDERED CONCEPTS")}
                </small>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="professional-collection-ribbon">
        <div>
          <Icon id="building" />
          <p>
            {t("物件之外，還有整個空間。", "Beyond the object. A whole space.")}
            <span>{t("鹽牆 · 飯店 · SPA · OEM 與品牌客製", "Salt walls · Hospitality · SPA · OEM & private label")}</span>
          </p>
        </div>
        <ArrowLink href="/business">{t("MONTARA 專業合作", "MONTARA Professional")}</ArrowLink>
      </div>
    </section>
  );
}
