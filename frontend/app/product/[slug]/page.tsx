import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products, findProduct } from "@/lib/data/products";
import { fetchAdminProductBySlug } from "@/lib/adminCatalog";
import { ProductDossier } from "@/components/product/ProductDossier";
import { AdminProductDossier } from "@/components/product/AdminProductDossier";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = findProduct(slug);
  if (p) return { title: `${p.zh} — MONTARA`, description: `${p.en} · MONTARA 系列體驗預覽。` };

  // Not in the hardcoded catalog — it may be an admin-created product
  // (backend-managed, created after this build; see lib/adminCatalog.ts).
  const adminProduct = await fetchAdminProductBySlug(slug);
  if (adminProduct) return { title: `${adminProduct.name} — MONTARA` };
  return {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (product) return <ProductDossier product={product} />;

  const adminProduct = await fetchAdminProductBySlug(slug);
  if (!adminProduct) notFound();

  return <AdminProductDossier product={adminProduct} />;
}
