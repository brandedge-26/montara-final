import { formatNTD } from "./orders";

// Mirrors the backend's Product model (models/product.model.js) — the
// categories match the storefront's own hardcoded catalog so a product
// created here slots straight into the matching /collections/<category>
// page there. "gift" is a flag (isGiftEdit), not a category, for the same
// reason.
export const PRODUCT_CATEGORIES = [
  "food",
  "bath",
  "massage",
  "home",
  "cooking",
  "professional",
  "bags",
  "shilajit",
  "honey",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  food: "Food & Culinary",
  bath: "Bath & Body",
  massage: "Massage & SPA",
  home: "Home & Décor",
  cooking: "Cooking & BBQ",
  professional: "Professional",
  bags: "Ladies Bags",
  shilajit: "Shilajit",
  honey: "Honey",
};

export const FEATURED_OPTIONS = ["none", "trending", "new-arrival"] as const;
export type FeaturedPlacement = (typeof FEATURED_OPTIONS)[number];

export const FEATURED_LABELS: Record<FeaturedPlacement, string> = {
  none: "None",
  trending: "Trending",
  "new-arrival": "New Arrival",
};

export type AdminProduct = {
  _id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  price: number;
  format: string;
  description: string;
  image: string;
  images: string[];
  isGiftEdit: boolean;
  isActive: boolean;
  featured: FeaturedPlacement;
  stock: number;
  sku: string;
  createdAt: string;
  updatedAt: string;
};

const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1").replace(
  /\/api\/v1\/?$/,
  "",
);

// Uploaded images come back as "/uploads/<file>" — relative to the backend,
// not this app — so resolve against its origin. A pasted external URL is
// already absolute and passes through untouched.
export function resolveProductImage(image: string): string {
  if (/^https?:\/\//.test(image)) return image;
  return `${API_ORIGIN}${image.startsWith("/") ? image : `/${image}`}`;
}

export { formatNTD };
