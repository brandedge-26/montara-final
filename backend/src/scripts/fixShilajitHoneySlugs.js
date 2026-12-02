// One-off: the real-photo Shilajit/Honey products (importProductPhotos.js)
// got their own new slugs instead of the original catalog's
// "montara-shilajit-resin"/"montara-honey" — since the shop grid's
// static-vs-DB dedupe matches by slug, that mismatch left the old
// placeholder-image static entries still visible alongside the new real
// ones. Align the slugs so the real-photo versions correctly replace them.
import "dotenv/config";
import connectDB from "../config/db.js";
import mongoose from "mongoose";
import { Product } from "../models/product.model.js";

await connectDB();

const renames = [
  { from: "Shilajit Resin 30g", slug: "montara-shilajit-resin" },
  { from: "Shilajit & Honey Single Dose Spoons (24-Pack)", slug: "montara-honey" },
];

for (const { from, slug } of renames) {
  const product = await Product.findOne({ name: from });
  if (!product) {
    console.log(`Not found: ${from}`);
    continue;
  }
  product.slug = slug;
  await product.save();
  console.log(`Updated "${from}" → slug "${slug}"`);
}

await mongoose.disconnect();
process.exit(0);
