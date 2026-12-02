import type { Product } from "./data/products";
import { productTranslations } from "./data/editorial";

const translationMap = new Map(productTranslations.map((p) => [p.id, p]));

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0));
    }
    row = next;
  }
  return row[b.length];
}

export function searchScore(p: Product, value: string): number {
  const q = value.toLowerCase().trim();
  if (!q) return 1;
  const translated = translationMap.get(p.id);
  const text = `${p.en} ${p.zh} ${translated?.ja || ""} ${translated?.ko || ""} ${p.keywords} ${p.sku}`.toLowerCase();
  if (text.includes(q)) return 100;
  if (q.length < 3) return 0;
  const words = text.split(/\s+/);
  const matches = q
    .split(/\s+/)
    .every((term) => words.some((w) => w.includes(term) || editDistance(term, w) <= Math.min(2, Math.floor(term.length / 4))));
  return matches ? 40 : 0;
}
