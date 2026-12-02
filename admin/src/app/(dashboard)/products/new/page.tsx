"use client";

import { useRouter } from "next/navigation";
import { usePageHeader } from "@/components/PageHeaderContext";
import ProductForm from "@/components/ProductForm";
import { api, ApiRequestError } from "@/lib/api";
import type { AdminProduct } from "@/lib/products";

export default function NewProductPage() {
  const router = useRouter();
  usePageHeader("Add Product", "Create a new product for the storefront.");

  async function handleCreate(data: FormData) {
    try {
      await api.post<{ product: AdminProduct }>("/admin/products", data);
      router.push("/products");
    } catch (err) {
      throw new Error(
        err instanceof ApiRequestError ? err.message : "Couldn't create this product.",
      );
    }
  }

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="max-w-2xl rounded-2xl border border-charcoal/10 bg-background p-6 dark:border-ivory/10">
        <ProductForm initial={null} submitLabel="Create product" onSubmit={handleCreate} />
      </div>
    </div>
  );
}
