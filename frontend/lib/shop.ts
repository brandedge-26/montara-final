import { collectionProducts, type Product } from "./data/products";
import { searchScore } from "./search";

export type ShopFormat = "all" | "object" | "set" | "professional";
export type ShopWeight = "all" | "500" | "1000" | "200";
export type ShopSort = "curated" | "name" | "weight";

const curatedLead: Record<string, number[]> = {
  bath: [27, 28, 25, 23],
  massage: [34, 33, 37],
  home: [41, 42, 50, 45],
  food: [5, 9, 1],
  cooking: [11, 17, 14],
  gift: [50, 30, 39],
  bags: [62, 61, 64],
  shilajit: [69],
  honey: [70],
  professional: [52, 54, 51, 58],
};

const curatedOrder = ["bath", "massage", "home", "food", "cooking", "shilajit", "honey", "bags", "gift", "professional"];

export function filterAndSortProducts(
  category: string,
  format: ShopFormat,
  weight: ShopWeight,
  query: string,
  sort: ShopSort,
): Product[] {
  const list = collectionProducts(category).filter(
    (p) =>
      searchScore(p, query) &&
      (format === "all" ||
        (format === "professional" && p.professional) ||
        (format === "set" && p.kind === "set") ||
        (format === "object" && p.kind !== "set" && !p.professional)) &&
      (weight === "all" || p.weight === Number(weight)),
  );

  if (sort === "curated") {
    const lead = category === "all" ? [27, 34, 42, 11, 62, 69, 70, 50, 52] : curatedLead[category] || [];
    const rank = (p: Product) =>
      lead.includes(p.id)
        ? lead.indexOf(p.id)
        : category === "all"
          ? 20 + curatedOrder.indexOf(p.category) * 10 + ((p.id - 1) % 10)
          : 10 + p.id;
    list.sort((a, b) => rank(a) - rank(b));
  }
  if (sort === "name") list.sort((a, b) => a.en.localeCompare(b.en));
  if (sort === "weight") list.sort((a, b) => (a.weight ?? Infinity) - (b.weight ?? Infinity));

  return list;
}
