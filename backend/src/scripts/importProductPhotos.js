// One-time import of real product photos the user dropped into
// "E-commerce products pictures/" at the project root, into the
// admin-managed Product catalog. Run with: node src/scripts/importProductPhotos.js
// Safe to re-run — skips any product whose name already exists.
import "dotenv/config";
import connectDB from "../config/db.js";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { Product } from "../models/product.model.js";
import { slugify } from "../utils/slugify.js";

const SRC = "C:\\Users\\User\\Documents\\Projects\\montare-final\\E-commerce products pictures";
const BAGS = `${SRC}\\Cotton craft ladies fancy bags`;
const HS = `${SRC}\\Honey & Shilajit`;

const items = [
  // --- Bags (real photos for the 8 original named designs + new ones found in the folder) ---
  { name: "Classic Navy Canvas Tote", category: "bags", price: 680, main: `${BAGS}\\IMG_3892.JPG`, gallery: [`${BAGS}\\IMG_3893.JPG`] },
  { name: "Rose Noire Crossbody Tote", category: "bags", price: 880, main: `${BAGS}\\IMG_3894.JPG`, gallery: [`${BAGS}\\IMG_3895.JPG`, `${BAGS}\\IMG_3896.JPG`, `${BAGS}\\IMG_3897.JPG`], featured: "trending" },
  { name: "Bird Nerd Canvas Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3899.JPG` },
  { name: "Poppy Field Jute Tote", category: "bags", price: 620, main: `${BAGS}\\IMG_3900.JPG` },
  { name: "Wildflower Script Jute Tote", category: "bags", price: 620, main: `${BAGS}\\IMG_3901.JPG` },
  { name: "Grow in Grace Jute Tote", category: "bags", price: 620, main: `${BAGS}\\IMG_3902.JPG` },
  { name: "Carnation Bouquet Jute Tote", category: "bags", price: 620, main: `${BAGS}\\IMG_3903.JPG` },
  { name: "Butterfly Garden Jute Tote Pouch", category: "bags", price: 680, main: `${BAGS}\\IMG_3904.JPG` },
  { name: "Chase Your Dreams Jute Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3905.JPG` },

  { name: "Sup Sling Crossbody Bag", category: "bags", price: 480, main: `${BAGS}\\IMG_3939.JPG` },
  { name: "Vintage Pattern Mini Crossbody Bag", category: "bags", price: 780, main: `${BAGS}\\IMG_3940.JPG` },
  { name: "Woven Straw Tote Bag", category: "bags", price: 880, main: `${BAGS}\\IMG_3941.JPG` },
  { name: "Striped Canvas Tote", category: "bags", price: 680, main: `${BAGS}\\IMG_3942.JPG`, gallery: [`${BAGS}\\IMG_3943.JPG`] },
  { name: "Merci Jute Tote", category: "bags", price: 620, main: `${BAGS}\\IMG_3944.JPG` },
  { name: "Cow Print Canvas Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3945.JPG`, gallery: [`${BAGS}\\IMG_3946.JPG`] },
  { name: "Leather Tote with Bear Charm", category: "bags", price: 1280, main: `${BAGS}\\IMG_3947.JPG`, featured: "trending" },
  { name: "Dotted Canvas Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3948.JPG` },
  { name: "Woven Straw Tote (Pair)", category: "bags", price: 880, main: `${BAGS}\\IMG_3949.JPG` },
  { name: "Straw Basket Bag with Chain Handle", category: "bags", price: 980, main: `${BAGS}\\IMG_3950.JPG` },

  { name: "Star Pattern Canvas Tote", category: "bags", price: 480, main: `${BAGS}\\IMG_3956.JPG` },
  { name: "Lotus Pond Ink Painting Tote", category: "bags", price: 620, main: `${BAGS}\\IMG_3958.JPG` },
  { name: "Romantic Garden Rose Tote", category: "bags", price: 680, main: `${BAGS}\\IMG_3962.JPG`, gallery: [`${BAGS}\\IMG_3960.JPG`] },
  { name: "Jardin de Printemps Wildflower Tote", category: "bags", price: 680, main: `${BAGS}\\IMG_3964.JPG` },
  { name: "L'Art Des Fleurs Wildflower Tote", category: "bags", price: 780, main: `${BAGS}\\IMG_3966.JPG` },
  { name: "So Cute Doggy Tote", category: "bags", price: 480, main: `${BAGS}\\IMG_3968.JPG` },
  { name: "Cat Doodle Canvas Tote", category: "bags", price: 480, main: `${BAGS}\\IMG_3970.JPG` },
  { name: "Beauty Contest Floral Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3972.JPG` },
  { name: "Love You Heart Canvas Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3974.JPG` },
  { name: "Purple Tulip Canvas Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3976.JPG` },
  { name: "Plum Blossom Calligraphy Tote", category: "bags", price: 680, main: `${BAGS}\\IMG_3978.JPG`, gallery: [`${BAGS}\\IMG_3980.JPG`], featured: "new-arrival" },
  { name: "Clover & Butterfly Canvas Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3982.JPG` },
  { name: "Beauty Contest Bunny Tote", category: "bags", price: 580, main: `${BAGS}\\IMG_3984.JPG` },
  { name: "Mountain Lake Landscape Tote", category: "bags", price: 620, main: `${BAGS}\\IMG_3986.JPG` },

  // --- Honey & Shilajit ---
  { name: "Shilajit Resin 30g", category: "shilajit", price: 980, main: `${HS}\\319141F5-B668-4668-8D28-4FC4D2CEE12A.png`, featured: "new-arrival" },
  {
    name: "Shilajit & Honey Single Dose Spoons (24-Pack)",
    category: "honey",
    price: 1680,
    main: `${HS}\\IMG_3762.JPG`,
    gallery: [`${HS}\\992EC921-D406-4DDC-90C0-073AE74C7A0B.png`],
    featured: "new-arrival",
  },
];

const uploadCache = new Map();
async function uploadImage(absPath) {
  if (uploadCache.has(absPath)) return uploadCache.get(absPath);
  const result = await cloudinary.uploader.upload(absPath, { folder: "montara/products" });
  uploadCache.set(absPath, result.secure_url);
  return result.secure_url;
}

function uniqueSlug(name, existingSlugs) {
  const base = slugify(name) || "product";
  let slug = base;
  let n = 1;
  while (existingSlugs.has(slug)) {
    n += 1;
    slug = `${base}-${n}`;
  }
  existingSlugs.add(slug);
  return slug;
}

await connectDB();
const existingSlugs = new Set((await Product.find({}, "slug")).map((p) => p.slug));

let created = 0;
let skipped = 0;
for (const item of items) {
  const exists = await Product.findOne({ name: item.name });
  if (exists) {
    console.log(`Skip (already exists): ${item.name}`);
    skipped += 1;
    continue;
  }

  const image = await uploadImage(item.main);
  const images = [];
  for (const g of item.gallery ?? []) {
    images.push(await uploadImage(g));
  }

  const slug = uniqueSlug(item.name, existingSlugs);
  const sku = `IMP-${Date.now().toString(36).toUpperCase()}-${created}`;

  await Product.create({
    name: item.name,
    slug,
    category: item.category,
    price: item.price,
    stock: 30,
    image,
    images,
    isActive: true,
    featured: item.featured ?? "none",
    sku,
  });
  console.log(`Created: ${item.name} (${item.category}, NT$${item.price})`);
  created += 1;
}

console.log(`\nDone. Created ${created}, skipped ${skipped} (already existed).`);
await mongoose.disconnect();
process.exit(0);
