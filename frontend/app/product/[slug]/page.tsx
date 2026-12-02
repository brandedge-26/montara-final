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

  // The DB-backed catalog takes priority — it's where a migrated product's
  // current (admin-editable) name/price/image actually live now. Only fall
  // back to the hardcoded catalog's own copy if nothing matches in the DB.
  const adminProduct = await fetchAdminProductBySlug(slug);
  if (adminProduct) return { title: `${adminProduct.nameZh || adminProduct.name} — MONTARA` };

  const p = findProduct(slug);
  if (p) return { title: `${p.zh} — MONTARA`, description: `${p.en} · MONTARA 系列體驗預覽。` };
  return {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const adminProduct = await fetchAdminProductBySlug(slug);
  if (adminProduct) return <AdminProductDossier product={adminProduct} />;

  const product = findProduct(slug);
  if (!product) notFound();

  return <ProductDossier product={product} />;
}
