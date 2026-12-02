"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { products, productPath, collectionFor } from "@/lib/data/products";
import { searchScore } from "@/lib/search";
import { Icon } from "../../Icons";
import { ProductImage } from "../../ProductImage";
import { EmptyState } from "../../EmptyState";

export function SearchPanel() {
  const { t, l, name, closeOverlay } = useApp();
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  const matches = useMemo(
    () =>
      products
        .map((p) => ({ p, score: searchScore(p, value) }))
        .filter((x) => x.score)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.p),
    [value],
  );

  return (
    <>
      <p className="eyebrow">FIND YOUR ELEMENT</p>
      <h2>{t("你想探索什麼？", "What speaks to you?", "何を探していますか？", "무엇을 찾고 있나요?")}</h2>
      <div className="search-field">
        <Icon id="search" />
        <input
          id="global-search"
          ref={inputRef}
          type="search"
          autoComplete="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={t("沐浴、按摩、禮盒、鹽牆…", "Bath, massage, gifts, salt walls…", "バス、マッサージ、ギフト…", "목욕, 마사지, 선물…")}
          aria-label={t("搜尋所有物件", "Search all objects", "すべて検索", "전체 검색")}
        />
        <kbd>ESC</kbd>
      </div>
      <div className="search-suggestions">
        {["bath", "massage", "gift", "salt wall"].map((q) => (
          <button key={q} type="button" onClick={() => setValue(q)}>
            {q}
          </button>
        ))}
      </div>
      <div id="global-search-results">
        <div className="search-result-count">
          <span>
            {matches.length} {t("款概念物件", "CONCEPT OBJECTS", "アイテム", "오브제")}
          </span>
          <span>{value ? t("依名稱與用途搜尋", "Matched by name and purpose") : t("從任何一件開始", "BEGIN ANYWHERE")}</span>
        </div>
        {matches.length ? (
          <div className="search-result-list">
            {matches.map((p) => (
              <Link
                key={p.id}
                href={productPath(p)}
                onClick={closeOverlay}
              >
                <div>
                  <ProductImage p={p} />
                </div>
                <span>
                  <small>
                    {l(collectionFor(p.category))} / {p.sku}
                  </small>
                  <strong>{name(p)}</strong>
                  <em>{p.format || t("系列概念", "Collection concept")}</em>
                </span>
                <Icon id="arrow" />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            heading={t("換個關鍵字，再找找。", "Try another word.")}
            body={t("可以試試 bath、spa、gift 或物件名稱。", "Try bath, spa, gift, or an object name.")}
            label={t("探索物件", "Explore objects")}
          />
        )}
      </div>
    </>
  );
}
