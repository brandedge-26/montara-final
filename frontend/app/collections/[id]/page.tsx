import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { collections, collectionFor } from "@/lib/data/products";
import { ShopView } from "@/components/shop/ShopView";

export function generateStaticParams() {
  return collections.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = collectionFor(id);
  if (!c) return {};
  return { title: `${c.zh} — MONTARA`, description: c.lead.zh };
}

export default async function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!collectionFor(id)) notFound();

  return <ShopView category={id} />;
}
