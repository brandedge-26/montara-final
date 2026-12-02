export type AdminReview = {
  _id: string;
  user: { _id: string; name: string; email: string } | null;
  productHref: string;
  rating: number;
  comment: string;
  createdAt: string;
};

// Products are still hardcoded on the storefront (no catalog here to look
// up a real name/image from), so reviews are labeled from their href —
// "/product/himalayan-pink-salt-fine-500g" -> "Himalayan pink salt fine 500g".
// Matches both the current storefront's "/product/<slug>" hrefs and the
// older "/shop/<slug>" convention, in case any data predates the rename.
export function formatProductLabel(productHref: string): string {
  const slug = productHref.replace(/^\/(product|shop)\//, "");
  const words = slug.split("-").filter(Boolean);
  if (words.length === 0) return productHref;
  return words
    .map((word, i) => (i === 0 ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}
