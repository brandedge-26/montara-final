"use client";

import { useState } from "react";
import {
  PRODUCT_CATEGORIES,
  CATEGORY_LABELS,
  FEATURED_OPTIONS,
  FEATURED_LABELS,
  resolveProductImage,
  type AdminProduct,
  type ProductCategory,
  type FeaturedPlacement,
} from "@/lib/products";

const inputClass =
  "w-full rounded-xl border-2 border-charcoal/15 bg-background px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:bg-transparent dark:text-ivory dark:placeholder:text-ivory/40";

const MAX_GALLERY = 3;

type FormState = {
  name: string;
  category: ProductCategory;
  price: string;
  stock: string;
  format: string;
  description: string;
  isGiftEdit: boolean;
  isActive: boolean;
  featured: FeaturedPlacement;
};

const EMPTY_FORM: FormState = {
  name: "",
  category: "bath",
  price: "",
  stock: "0",
  format: "",
  description: "",
  isGiftEdit: false,
  isActive: true,
  featured: "none",
};

function fromProduct(product: AdminProduct): FormState {
  return {
    name: product.name,
    category: product.category,
    price: String(product.price),
    stock: String(product.stock),
    format: product.format,
    description: product.description,
    isGiftEdit: product.isGiftEdit,
    isActive: product.isActive,
    featured: product.featured,
  };
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function ProductForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: AdminProduct | null;
  submitLabel: string;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<FormState>(initial ? fromProduct(initial) : EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  // Existing gallery URLs the admin hasn't removed, plus newly chosen files
  // to add — together capped at MAX_GALLERY, same limit the backend enforces.
  const [keptGalleryUrls, setKeptGalleryUrls] = useState<string[]>(initial?.images ?? []);
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const previewSrc = imageFile
    ? URL.createObjectURL(imageFile)
    : imageUrl.trim()
      ? imageUrl.trim()
      : initial
        ? resolveProductImage(initial.image)
        : null;

  const gallerySlotsUsed = keptGalleryUrls.length + newGalleryFiles.length;
  const gallerySlotsLeft = Math.max(0, MAX_GALLERY - gallerySlotsUsed);

  function handleAddGalleryFiles(files: FileList | null) {
    if (!files) return;
    const picked = Array.from(files).slice(0, gallerySlotsLeft);
    setNewGalleryFiles((prev) => [...prev, ...picked]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }
    const price = Number(form.price);
    if (!form.price.trim() || Number.isNaN(price) || price < 0) {
      setError("Please enter a valid price.");
      return;
    }
    const stock = Number(form.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      setError("Please enter a valid stock quantity.");
      return;
    }
    if (!initial && !imageFile && !imageUrl.trim()) {
      setError("Upload an image or paste an image URL.");
      return;
    }

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("category", form.category);
    fd.append("price", form.price);
    fd.append("stock", form.stock);
    fd.append("format", form.format.trim());
    fd.append("description", form.description.trim());
    fd.append("isGiftEdit", String(form.isGiftEdit));
    fd.append("isActive", String(form.isActive));
    fd.append("featured", form.featured);
    if (imageFile) fd.append("image", imageFile);
    else if (imageUrl.trim()) fd.append("imageUrl", imageUrl.trim());
    // Editing: always resend the kept URLs (even if unchanged) so the
    // backend's replace-on-submit gallery logic doesn't drop them when only
    // new files are added. Creating: there's nothing kept yet.
    if (keptGalleryUrls.length > 0) fd.append("imagesUrls", keptGalleryUrls.join(","));
    newGalleryFiles.forEach((file) => fd.append("images", file));
    if (initial && gallerySlotsUsed === 0) fd.append("clearGallery", "true");

    setIsSaving(true);
    try {
      await onSubmit(fd);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save this product.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Name
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Rose Petal Bath Soak"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Category
          <select
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as ProductCategory }))}
            className={`${inputClass} cursor-pointer`}
          >
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Price (NT$)
          <input
            type="number"
            min="0"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="e.g. 450"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Stock quantity
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
            placeholder="e.g. 20"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Format (optional)
          <input
            type="text"
            value={form.format}
            onChange={(e) => setForm((f) => ({ ...f, format: e.target.value }))}
            placeholder="e.g. 400g jar"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Featured placement
          <select
            value={form.featured}
            onChange={(e) => setForm((f) => ({ ...f, featured: e.target.value as FeaturedPlacement }))}
            className={`${inputClass} cursor-pointer`}
          >
            {FEATURED_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {FEATURED_LABELS[option]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
        Description (optional)
        <textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          rows={3}
          placeholder="A short description shown on the product page."
          className={`${inputClass} resize-none`}
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Main image
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className={`${inputClass} cursor-pointer file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#225355] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ivory`}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-charcoal/70 dark:text-ivory/70">
          Or paste an image URL
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://…"
            disabled={Boolean(imageFile)}
            className={`${inputClass} disabled:opacity-50`}
          />
        </label>
      </div>

      {previewSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewSrc}
          alt="Product preview"
          className="h-32 w-32 rounded-xl border border-charcoal/10 object-cover dark:border-ivory/10"
        />
      )}

      <div className="flex flex-col gap-2">
        <p className="text-sm text-charcoal/70 dark:text-ivory/70">
          Additional images ({gallerySlotsUsed}/{MAX_GALLERY}) — extra angles or details.
        </p>
        <div className="flex flex-wrap gap-3">
          {keptGalleryUrls.map((url, i) => (
            <div key={url + i} className="relative h-20 w-20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveProductImage(url)}
                alt=""
                className="h-full w-full rounded-lg border border-charcoal/10 object-cover dark:border-ivory/10"
              />
              <button
                type="button"
                onClick={() => setKeptGalleryUrls((prev) => prev.filter((_, idx) => idx !== i))}
                aria-label="Remove image"
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-charcoal text-ivory"
              >
                <CloseIcon />
              </button>
            </div>
          ))}
          {newGalleryFiles.map((file, i) => (
            <div key={file.name + i} className="relative h-20 w-20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={URL.createObjectURL(file)}
                alt=""
                className="h-full w-full rounded-lg border border-charcoal/10 object-cover dark:border-ivory/10"
              />
              <button
                type="button"
                onClick={() => setNewGalleryFiles((prev) => prev.filter((_, idx) => idx !== i))}
                aria-label="Remove image"
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-charcoal text-ivory"
              >
                <CloseIcon />
              </button>
            </div>
          ))}
          {gallerySlotsLeft > 0 && (
            <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-charcoal/20 text-center text-[10px] text-charcoal/50 hover:border-charcoal/40 dark:border-ivory/20 dark:text-ivory/50">
              + Add image
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleAddGalleryFiles(e.target.files)}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal/70 dark:text-ivory/70">
          <input
            type="checkbox"
            checked={form.isGiftEdit}
            onChange={(e) => setForm((f) => ({ ...f, isGiftEdit: e.target.checked }))}
            className="h-4 w-4 cursor-pointer accent-[#225355]"
          />
          Include in the Gift Edit
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-charcoal/70 dark:text-ivory/70">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            className="h-4 w-4 cursor-pointer accent-[#225355]"
          />
          Visible on the storefront
        </label>
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="mt-2 flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xl border-2 border-charcoal/15 px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-charcoal/5 dark:border-ivory/15 dark:text-ivory dark:hover:bg-ivory/5"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSaving}
          className="cursor-pointer rounded-xl bg-[#225355] px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-[#1a4042] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
