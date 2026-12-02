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
