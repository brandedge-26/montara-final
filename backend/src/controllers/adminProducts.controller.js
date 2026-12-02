import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Product, PRODUCT_CATEGORIES, FEATURED_OPTIONS } from "../models/product.model.js";
import { slugify } from "../utils/slugify.js";

// uploadProductImages (upload.middleware.js) uses .fields(), so uploaded
// files live at req.files.image[0] / req.files.images[...], not req.file.
// Each uploaded file's .path is already the absolute Cloudinary secure_url.
function resolveImage(req) {
  // A freshly uploaded file wins; otherwise fall back to a pasted URL —
  // the admin form offers either, never both at once.
  const uploaded = req.files?.image?.[0];
  if (uploaded) return uploaded.path;
  if (req.body.imageUrl?.trim()) return req.body.imageUrl.trim();
  return null;
}

// Up to 3 extra angles/details: uploaded files first, then any pasted URLs
// (comma-separated in imagesUrls), combined and capped at 3.
function resolveGalleryImages(req) {
  const uploaded = (req.files?.images ?? []).map((file) => file.path);
  const pastedUrls = (req.body.imagesUrls ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
  return [...uploaded, ...pastedUrls].slice(0, 3);
}

async function uniqueSlug(name, excludeId) {
  const base = slugify(name) || "product";
  let slug = base;
  let suffix = 1;
  // Rare in practice (two products with the same name), but loop rather
  // than assume the first fallback is free.
  while (
    await Product.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })
  ) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

function validateFields({ name, category, price, isGiftEdit, featured, stock }, { requireImage, hasImage }) {
  if (!name?.trim()) {
    throw new ApiError(400, "Name is required");
  }
  if (!PRODUCT_CATEGORIES.includes(category)) {
    throw new ApiError(400, "Please choose a valid category");
  }
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new ApiError(400, "Please enter a valid price");
  }
  if (isGiftEdit !== undefined && !["true", "false", true, false].includes(isGiftEdit)) {
    throw new ApiError(400, "Invalid gift edit flag");
  }
  if (featured !== undefined && !FEATURED_OPTIONS.includes(featured)) {
    throw new ApiError(400, "Invalid featured placement");
  }
  const numericStock = stock === undefined || stock === "" ? 0 : Number(stock);
  if (!Number.isFinite(numericStock) || numericStock < 0 || !Number.isInteger(numericStock)) {
    throw new ApiError(400, "Please enter a valid stock quantity");
  }
  if (requireImage && !hasImage) {
    throw new ApiError(400, "An image (upload or URL) is required");
  }
  return { price: numericPrice, stock: numericStock };
}

export const getAllProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, { products }, "Products fetched"));
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, category, format, description } = req.body;
  const image = resolveImage(req);
  const { price, stock } = validateFields(req.body, { requireImage: true, hasImage: Boolean(image) });

  const slug = await uniqueSlug(name);
  const sku = `ADM-${Date.now().toString(36).toUpperCase()}`;

  const product = await Product.create({
    name: name.trim(),
    slug,
    category,
    price,
    stock,
    format: format?.trim() || "",
    description: description?.trim() || "",
    image,
    images: resolveGalleryImages(req),
    isGiftEdit: req.body.isGiftEdit === "true" || req.body.isGiftEdit === true,
    featured: req.body.featured || "none",
    sku,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { product }, "Product created"));
});

export const updateProduct = asyncHandler(async (req, res) => {
  const existing = await Product.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, "Product not found");
  }

  const { name, category, format, description } = req.body;
  const newImage = resolveImage(req);
  const { price, stock } = validateFields(req.body, { requireImage: false, hasImage: true });

  if (name.trim() !== existing.name) {
    existing.slug = await uniqueSlug(name, existing._id);
  }
  existing.name = name.trim();
  existing.category = category;
  existing.price = price;
  existing.stock = stock;
  existing.format = format?.trim() || "";
  existing.description = description?.trim() || "";
  existing.isGiftEdit = req.body.isGiftEdit === "true" || req.body.isGiftEdit === true;
  existing.featured = req.body.featured || "none";
  if (req.body.isActive !== undefined) {
    existing.isActive = req.body.isActive === "true" || req.body.isActive === true;
  }
  if (newImage) existing.image = newImage;
  // Only replace the gallery when new images/URLs were actually submitted —
  // otherwise leave the existing set alone (editing other fields shouldn't
  // silently wipe the gallery).
  const newGallery = resolveGalleryImages(req);
  if (newGallery.length > 0 || req.body.clearGallery === "true") {
    existing.images = newGallery;
  }

  await existing.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { product: existing }, "Product updated"));
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return res.status(200).json(new ApiResponse(200, {}, "Product deleted"));
});
