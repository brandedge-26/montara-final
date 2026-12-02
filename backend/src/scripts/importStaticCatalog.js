// One-time import of the storefront's old hardcoded 70-product catalog into
// the real admin-managed Product DB, reusing the exact same slugs/prices it
// already computes (see frontend/scripts/exportCatalog.ts + catalog-export.json)
// so switching the frontend to read these from the DB doesn't change a thing
// a shopper sees. Safe to re-run — skips anything whose slug already exists
// (including the 8 bags + shilajit/honey already migrated with real photos
// by importProductPhotos.js, via the explicit SKIP_IDS list below).
// Run with: node src/scripts/importStaticCatalog.js
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import connectDB from "../config/db.js";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { Product } from "../models/product.model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXPORT_PATH = path.resolve(__dirname, "../../../frontend/scripts/catalog-export.json");
const ASSETS_DIR = path.resolve(__dirname, "../../../frontend/public/assets");

// Already covered by real product photography in importProductPhotos.js —
// don't create a second, placeholder-image copy of these.
const SKIP_IDS = new Set([61, 62, 63, 64, 65, 66, 67, 68, 69, 70]);

const catalog = JSON.parse(fs.readFileSync(EXPORT_PATH, "utf8"));

const uploadCache = new Map();
async function uploadAsset(assetName) {
  if (uploadCache.has(assetName)) return uploadCache.get(assetName);
  const filePath = path.join(ASSETS_DIR, `${assetName}.webp`);
  const result = await cloudinary.uploader.upload(filePath, { folder: "montara/products" });
  uploadCache.set(assetName, result.secure_url);
  return result.secure_url;
}

await connectDB();
const existingSlugs = new Set((await Product.find({}, "slug")).map((p) => p.slug));

let created = 0;
let skipped = 0;
for (const item of catalog) {
  if (item.category === "professional") {
    // Quote-based, never had a real shelf price — stays static-only.
    skipped += 1;
    continue;
  }
  if (SKIP_IDS.has(item.id)) {
    skipped += 1;
    continue;
  }
  if (existingSlugs.has(item.slug)) {
    console.log(`Skip (slug already exists): ${item.en}`);
    skipped += 1;
    continue;
  }

  const image = await uploadAsset(item.asset);
  const sku = `LEGACY-${item.sku}`;

  await Product.create({
    name: item.en,
    nameZh: item.zh ?? "",
    nameJa: item.ja ?? "",
    nameKo: item.ko ?? "",
    slug: item.slug,
    category: item.category,
    price: item.price,
    format: item.format ?? "",
    image,
    isGiftEdit: item.gift,
    featured: item.featured ? "trending" : "none",
    stock: 40,
    sku,
    legacyId: item.id,
  });
  existingSlugs.add(item.slug);
  console.log(`Created: ${item.en} (${item.category}, NT$${item.price})`);
  created += 1;
}

console.log(`\nDone. Created ${created}, skipped ${skipped}.`);
await mongoose.disconnect();
process.exit(0);
