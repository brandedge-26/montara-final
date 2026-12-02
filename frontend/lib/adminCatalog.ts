// The backend's admin-managed catalog (see backend/src/models/product.model.js)
// — a separate, additive pool of products alongside the hardcoded one in
// lib/data/products.ts. Fetched client- and server-side from the public
// (unauthenticated) /products endpoints.

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
const API_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, "");

export type FeaturedPlacement = "none" | "trending" | "new-arrival";

export interface AdminCatalogProduct {
  _id: string;
  name: string;
  // Only set on products migrated from the old hardcoded catalog (see
  // backend/src/scripts/importStaticCatalog.js) — empty string otherwise,
  // which `adminProductName` below treats as "fall back to `name`".
  nameZh?: string;
  nameJa?: string;
  nameKo?: string;
  slug: string;
  category: string;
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
}

// Resolves a product's display name for the given language, falling back to
// the (always-present) English `name` when no translation was migrated in.
export function adminProductName(p: AdminCatalogProduct, lang: "zh" | "en" | "ja" | "ko"): string {
  if (lang === "zh" && p.nameZh) return p.nameZh;
  if (lang === "ja" && p.nameJa) return p.nameJa;
  if (lang === "ko" && p.nameKo) return p.nameKo;
  return p.name;
}

// An uploaded image comes back as "/uploads/<file>", relative to the
// backend, not this app — resolve it against the API's own origin. A
// pasted external URL is already absolute and passes through untouched.
export function resolveAdminProductImage(image: string): string {
  if (/^https?:\/\//.test(image)) return image;
  return `${API_ORIGIN}${image.startsWith("/") ? image : `/${image}`}`;
}

export async function fetchAdminProducts(category?: string): Promise<AdminCatalogProduct[]> {
  try {
    const qs = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
    const res = await fetch(`${API_URL}/products${qs}`);
    if (!res.ok) return [];
    const body = await res.json();
    return body?.data?.products ?? [];
  } catch {
    return [];
  }
}

export async function fetchAdminProductBySlug(slug: string): Promise<AdminCatalogProduct | null> {
  try {
    const res = await fetch(`${API_URL}/products/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data?.product ?? null;
  } catch {
    return null;
  }
}
