import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles } from "@/lib/data/editorial";
import { ArticleDossier } from "@/components/journal/ArticleDossier";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((a) => a.id === slug);
  if (!article) return {};
  return { title: `${article.title.zh} — MONTARA Journal`, description: article.excerpt.zh };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((a) => a.id === slug);
  if (!article) notFound();

  return <ArticleDossier article={article} />;
}
