"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { findProduct, productPath, collectionFor } from "@/lib/data/products";
import { Icon } from "../Icons";
import { NicheArchitecture } from "../NicheArchitecture";
import { ProductImage } from "../ProductImage";

interface Scene {
  id: string;
  en: string;
  zh: string;
  ja: string;
  ko: string;
  image: string;
  ids: number[];
  headline: { en: string; zh: string };
  copy: { en: string; zh: string };
  positions: [number, number][];
}

const scenes: Scene[] = [
  {
    id: "evening",
    en: "An evening ritual",
    zh: "晚間 SPA",
    ja: "夜のリチュアル",
    ko: "저녁 리추얼",
    image: "spa-architecture",
    ids: [27, 25, 34],
    headline: { en: "A little time, entirely yours.", zh: "留一段時光，專屬自己。" },
    copy: { en: "Body polish, a foot-bath concept and massage stones. Explore each object in its own role.", zh: "身體護理、足浴與按摩石。探索物件各自的用途。" },
    positions: [[61, 54], [36, 77], [81, 72]],
  },
  {
    id: "table",
    en: "At the table",
    zh: "分享餐桌",
    ja: "食卓の時間",
    ko: "함께하는 식탁",
    image: "culinary-scene",
    ids: [5, 11, 8],
    headline: { en: "Make room for sharing.", zh: "讓相聚，回歸細緻。" },
    copy: { en: "Seasoning, a grinder and a cooking plate. A different perspective on the everyday table.", zh: "調味、研磨罐與料理板。為日常餐桌，添一份用心。" },
    positions: [[78, 53], [47, 72], [26, 60]],
  },
  {
    id: "home",
    en: "A quiet corner",
    zh: "居家片刻",
    ja: "静かなひととき",
    ko: "고요한 공간",
    image: "quiet-home",
    ids: [41, 42, 50],
    headline: { en: "A place for your own rhythm.", zh: "為日常，留一點從容。" },
    copy: { en: "A candle holder, a mineral bowl and a considered gift box. Objects to make a space your own.", zh: "燭台、礦石碗與典藏禮盒。為空間，找到你的生活節奏。" },
    positions: [[72, 57], [45, 73], [26, 59]],
  },
];

export function LivingScenes() {
  const app = useApp();
  const { t, l, name, builder, addBuilder } = app;
  const [sceneId, setSceneId] = useState("evening");
  const [selected, setSelected] = useState(27);
  const [light, setLight] = useState(80);

  const scene = scenes.find((s) => s.id === sceneId) ?? scenes[0];
  const selectedId = scene.ids.includes(selected) ? selected : scene.ids[0];
  const selectedProduct = findProduct(selectedId)!;

  const chooseScene = (id: string) => {
    const next = scenes.find((s) => s.id === id);
    if (!next) return;
    setSceneId(id);
    setSelected(next.ids[0]);
  };

  return (
    <section className="section living-scenes" id="living-scenes">
      <div className="house-section-heading">
        <div>
          <p className="eyebrow">02 / MAKE THE EVERYDAY YOURS</p>
          <h2 dangerouslySetInnerHTML={{ __html: t("先感受，<br>再找到你的選擇。", "Don't just browse.<br><em>Step into a ritual.</em>") }} />
        </div>
        <div>
          <p
            dangerouslySetInnerHTML={{
              __html: t(
                "切換生活場景，靠近標記物件。<br>選擇喜歡的元素，保留自己的儀式。",
                "Change the setting. Explore the marked objects.<br>Keep the elements that belong in your own ritual.",
              ),
            }}
          />
        </div>
      </div>

      <div className="scene-toolbar">
        <div role="tablist" aria-label={t("生活場景", "Living scenes")}>
          {scenes.map((s) => (
            <button
              key={s.id}
              role="tab"
              id={`scene-tab-${s.id}`}
              aria-controls="ritual-scene-stage"
              aria-selected={s.id === scene.id}
              tabIndex={s.id === scene.id ? 0 : -1}
              onClick={() => chooseScene(s.id)}
            >
              {l(s)}
            </button>
          ))}
        </div>
        <label className="scene-daylight">
          <Icon id="sun" />
          <span>{t("空間光線", "DAYLIGHT")}</span>
          <input
            id="scene-daylight"
            type="range"
            min={25}
            max={100}
            value={light}
            onChange={(e) => setLight(Number(e.target.value))}
            aria-label={t("調整場景光線", "Adjust scene illumination")}
          />
          <output>{light}%</output>
        </label>
      </div>

      <div className="scene-workspace">
        <div
          className="ritual-scene-stage"
          id="ritual-scene-stage"
          role="tabpanel"
          aria-labelledby={`scene-tab-${scene.id}`}
          style={{ "--scene-light": light / 100 } as React.CSSProperties}
        >
          <img className="ritual-scene-photo" src={`/assets/${scene.image}.webp`} alt={t("生活空間概念示意", "Lifestyle space concept")} loading="lazy" />
          <div className="ritual-scene-light" aria-hidden="true" />
          <span className="scene-top-note">MONTARA / LIVING SCENE {String(scenes.indexOf(scene) + 1).padStart(2, "0")}</span>
          <div className="scene-horizon" aria-hidden="true" />
          {scene.ids.map((id, i) => {
            const p = findProduct(id);
            if (!p) return null;
            const [x, y] = scene.positions[i];
            return (
              <button
                key={id}
                className={`scene-hotspot scene-hotspot-${i} ${selectedId === id ? "selected" : ""}`}
                style={{ "--sx": `${x}%`, "--sy": `${y}%` } as React.CSSProperties}
                aria-pressed={selectedId === id}
                aria-label={t("選擇 ", "Select ") + name(p)}
                onClick={() => setSelected(id)}
              >
                <span className="scene-object-plinth" aria-hidden="true" />
                <ProductImage p={p} />
                <span className="scene-hotspot-control">
                  <Icon id="plus" />
                  <small>{String(i + 1).padStart(2, "0")}</small>
                </span>
                <span className="scene-hotspot-label">{name(p)}</span>
              </button>
            );
          })}
          <div className="scene-floor-caption">
            <span>{t("空間概念影像 · 探索標記物件", "CONCEPT SPACE · EXPLORE THE MARKED OBJECTS")}</span>
            <span>FORM / FUNCTION / FEELING</span>
          </div>
        </div>

        <aside className="scene-inspector" id="scene-inspector" aria-live="polite">
          <span className="scene-selected-number">
            OBJECT {String(scene.ids.indexOf(selectedProduct.id) + 1).padStart(2, "0")} / 03
          </span>
          <div className="scene-inspection-object">
            <NicheArchitecture />
            <ProductImage p={selectedProduct} />
          </div>
          <div className="scene-object-copy">
            <small>{l(collectionFor(selectedProduct.category))}</small>
            <h3>{name(selectedProduct)}</h3>
            <p>{t("讓每件物件，各有位置。依照產品標示的用途，找到自己的日常儀式。", "Each object, with its own place. Find your ritual through its intended use.")}</p>
            {builder.includes(selectedProduct.id) ? (
              <button type="button" className="button" disabled>
                <span>{t("已保留在我的儀式", "Kept in my ritual")}</span>
                <Icon id="check" />
              </button>
            ) : (
              <button type="button" className="button" onClick={() => addBuilder(selectedProduct.id)}>
                <span>{t("加入我的儀式", "Add to my ritual")}</span>
                <Icon id="plus" />
              </button>
            )}
            <Link href={productPath(selectedProduct)} className="text-link scene-product-link">
              <span>{t("靠近這件物件", "Inspect the object")}</span>
              <Icon id="arrow" />
            </Link>
          </div>
        </aside>
      </div>

      <div className="scene-object-list" id="scene-object-list" aria-label={t("場景中的物件", "Objects in this scene")}>
        {scene.ids.map((id, i) => {
          const p = findProduct(id);
          if (!p) return null;
          return (
            <button key={id} aria-pressed={selectedId === id} onClick={() => setSelected(id)}>
              <span>0{i + 1}</span>
              {name(p)}
              <Icon id="arrow" />
            </button>
          );
        })}
      </div>

      <div className="scene-after">
        <p>
          <span className="status-dot" />
          {t("我的儀式", "MY RITUAL")} <b>{builder.length}</b> / 04
        </p>
        <Link href={`/ritual-builder?items=${scene.ids.join(",")}`} className="text-link" id="scene-compose-link">
          {t("編輯這份儀式", "Compose this ritual")}
          <Icon id="arrow" />
        </Link>
      </div>
    </section>
  );
}
