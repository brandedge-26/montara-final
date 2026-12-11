// One-off catalog expansion: the user generated a batch of new product
// photography (ChatGPT-made, already background-removed) and dropped it in
// frontend/public/sec-images/ — this uploads each selected image to
// Cloudinary (same montara/products folder the admin panel itself uses) and
// creates the matching Product document, so the home page sections built on
// top of them (Pink Salt Collection, Bath Salt Rituals, Gifting Edit) have
// real, API-backed products to show.
import "dotenv/config";
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { DB_NAME } from "../constants.js";
import { Product } from "../models/product.model.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const SEC_IMAGES = path.resolve("..", "frontend", "public", "sec-images");

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function uniqueSlug(name) {
  const base = slugify(name) || "product";
  let slug = base;
  let suffix = 1;
  while (await Product.exists({ slug })) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

function uploadImage(relPath) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      path.join(SEC_IMAGES, relPath),
      { folder: "montara/products", resource_type: "image" },
      (err, result) => (err ? reject(err) : resolve(result.secure_url)),
    );
  });
}

// name, category, price, file, { gift, featured, format, description, gallery }
const ITEMS = [
  // --- Himalayan Pink Salt Collection ---
  ["Himalayan Pink Salt Bulk Sack", "food", 580, "Montara-12-Colour-Products/Transparent/01-Bulk-sack.png"],
  ["Himalayan Pink Salt Grinder Jar", "food", 280, "Montara-12-Colour-Products/Transparent/02-Salt-grinder.png"],
  ["Himalayan Pink Salt Gold Lid Jar", "food", 320, "Montara-12-Colour-Products/Transparent/09-Gold-lid-jar.png"],
  ["Himalayan Pink Salt Kraft Pouch", "food", 220, "Montara-12-Colour-Products/Transparent/08-Kraft-pouch.png"],
  ["Himalayan Pink Salt Coarse Bowl", "food", 260, "Montara-12-Colour-Products/Transparent/11-Coarse-salt-bowl.png"],
  ["Himalayan Pink Salt Premium Jar", "food", 350, "Montara pink mineral jar with gold lid.png"],

  // --- Bath Salt Rituals (scent variants; "Original Form" already exists as "Bath Salt") ---
  ["Bath Salt – Lavender", "bath", 280, "Montara-8-Bath-Salt-Jars/Lavender.png"],
  ["Bath Salt – Rose", "bath", 280, "Montara-8-Bath-Salt-Jars/Rose.png"],
  ["Bath Salt – Jasmine", "bath", 280, "Montara-8-Bath-Salt-Jars/Jasmine.png"],
  ["Bath Salt – Eucalyptus", "bath", 280, "Montara-8-Bath-Salt-Jars/Eucalyptus.png"],
  ["Bath Salt – Mint", "bath", 280, "Montara-8-Bath-Salt-Jars/Mint.png"],
  ["Bath Salt – Calendula", "bath", 280, "Montara-8-Bath-Salt-Jars/Calendula.png"],
  ["Bath Salt – Ocean Breeze", "bath", 280, "Montara-8-Bath-Salt-Jars/Ocean-Breeze.png"],

  // --- Gifting Edit (new; existing gift items already in DB fill out the rest) ---
  [
    "Himalayan Pink Salt Massage Heart Gift Set",
    "massage",
    1680,
    "Montara Himalayan pink salt massage gift set.png",
    { gift: true, featured: "trending", gallery: ["Open Montara Himalayan salt massage set.png"] },
  ],
  ["Himalayan Pink Salt Black & Gold Gift Box", "food", 680, "Montara-6-Separate-Products/Black-Gold-Box.png", { gift: true }],
  ["Himalayan Salt Foot Soak Set", "bath", 580, "e8b48ea2-538e-442b-ac20-db17e9fb8e2c.png", { gift: true }],

  // --- Standalone additions (catalog breadth, no dedicated home section) ---
  ["Himalayan Salt Lick – Hanging", "home", 420, "Salt-Lick-Cutouts/Hanging-Salt-Lick.png"],
  ["Himalayan Salt Block – Small", "home", 280, "Salt-Lick-Cutouts/Small-Salt-Block.png"],
  ["Himalayan Salt BBQ Grill Slab", "cooking", 980, "Glowing salt-slab tabletop BBQ grill.png"],
  ["Salmon Pink Himalayan Massage Stone", "massage", 320, "Salmon-pink Himalayan massage stone.png"],
  ["Himalayan Pink Salt Natural Rock Pouch", "food", 320, "Montara-6-Separate-Products/Natural-Rock-Salt-Pouch.png"],
  ["Himalayan Pink Salt Decorative Rock", "home", 380, "Himalayan-Pink-Salt-Cutouts/Pink-Salt-Rock.png"],
];

async function main() {
  await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
  console.log("Connected.");

  const created = [];
  let i = 0;
  for (const [name, category, price, file, opts = {}] of ITEMS) {
    i += 1;
    const slug = await uniqueSlug(name);
    const image = await uploadImage(file);
    const galleryUrls = [];
    for (const g of opts.gallery ?? []) {
      galleryUrls.push(await uploadImage(g));
    }
    const sku = `ADM-${(Date.now() + i).toString(36).toUpperCase()}`;
    const product = await Product.create({
      name,
      slug,
      category,
      price,
      stock: 25,
      format: opts.format ?? "",
      description: opts.description ?? "",
      image,
      images: galleryUrls,
      isGiftEdit: Boolean(opts.gift),
      featured: opts.featured ?? "none",
      sku,
    });
    created.push(product.name);
    console.log(`created: ${product.name} (${product.slug})`);
  }

  console.log(`\nDone — created ${created.length} products.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
