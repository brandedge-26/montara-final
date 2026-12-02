"use client";

import { useApp } from "@/lib/state/AppContext";
import type { Product } from "@/lib/data/products";
import type { ImgHTMLAttributes } from "react";

type Props = { p: Product } & ImgHTMLAttributes<HTMLImageElement>;

export function ProductImage({ p, className = "", alt, ...rest }: Props) {
  const { name, t } = useApp();
  const statusText =
    p.imageStatus === "reference"
      ? t("現有系列產品照片", "current collection product photo")
      : t("概念材質影像", "concept material image", "コンセプト素材画像", "콘셉트 소재 이미지");
  return (
    <img
      className={className}
      src={`/assets/${p.asset}.webp`}
      alt={alt ?? `${name(p)} — ${statusText}`}
      loading="lazy"
      decoding="async"
      {...rest}
    />
  );
}
