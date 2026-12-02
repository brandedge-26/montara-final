const STOREFRONT_URL =
  process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "http://localhost:3000";

// Product images snapshotted onto orders/reviews are relative paths like
// "/shop/products/x.png" — they live in the storefront app's public/
// folder, not this app's, so they need the storefront's origin prepended
// to resolve at all.
export function resolveStorefrontImage(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${STOREFRONT_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
