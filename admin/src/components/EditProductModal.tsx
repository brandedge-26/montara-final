"use client";

import ProductForm from "./ProductForm";
import type { AdminProduct } from "@/lib/products";

export default function EditProductModal({
  open,
  product,
  onSave,
  onCancel,
}: {
  open: boolean;
  product: AdminProduct | null;
  onSave: (data: FormData) => Promise<void>;
  onCancel: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-hidden={!open}
        tabIndex={-1}
        onClick={onCancel}
        className={`fixed inset-0 z-[60] cursor-default bg-charcoal/50 backdrop-blur-sm transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        className={`fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <div
          className={`font-grotesque my-8 w-full max-w-xl rounded-2xl border border-charcoal/10 bg-background p-6 shadow-xl transition-transform duration-200 dark:border-ivory/10 ${
            open ? "scale-100" : "scale-95"
          }`}
        >
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            Edit product
          </h2>
          <div className="mt-4">
            {open && (
              <ProductForm
                key={product?._id}
                initial={product}
                submitLabel="Save changes"
                onSubmit={onSave}
                onCancel={onCancel}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
