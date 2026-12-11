// One-off cleanup: a 2026-12-02 bulk-seed batch created several product
// *names* reusing the exact same stock photo per cluster (e.g. 8 different
// "massage" product names all pointing at the same image) — the shop grid
// visibly repeats the same thumbnail over and over. This keeps exactly one
// product per duplicate-image cluster (preferring a `featured` or
// `isGiftEdit` entry so the Gifts page and trending rails keep a
// representative) and deletes the rest. Full product list is backed up to
// JSON first.
import "dotenv/config";
import dns from "node:dns";
import fs from "node:fs";
import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";
import { Product } from "../models/product.model.js";

// Same SRV-lookup workaround as src/config/db.js — this network's resolver
// doesn't proxy mongodb+srv:// SRV/TXT queries correctly.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const DELETE_IDS = [
  // kruz4bat1c0v0xmanzae.webp cluster — kept: MONTARA Luxury Wellness Box
  "6b1009dc9dcb979ea3cda5bb",
  "6b1009dc9dcb979ea3cda5b8",
  "6b1009d89dcb979ea3cda5b1",
  "6b1009d59dcb979ea3cda5a8",
  // izvcwstrxgkljuedb0j8.webp cluster — kept: Full Body Massage Stone Set
  "6b1009dc9dcb979ea3cda5ba",
  "6b1009dc9dcb979ea3cda5b9",
  "6b1009dc9dcb979ea3cda5b7",
  "6b1009d89dcb979ea3cda5b0",
  "6b1009d89dcb979ea3cda5af",
  "6b1009d89dcb979ea3cda5ae",
  "6b1009d89dcb979ea3cda5ad",
  // o0e03yehdypgv7fflxgo.webp cluster — kept: Himalayan Massage Stone
  "6b1009dc9dcb979ea3cda5b6",
  "6b1009d89dcb979ea3cda5b2",
  "6b1009d79dcb979ea3cda5ab",
  "6b1009d79dcb979ea3cda5aa",
  // s4vb4lpwqydpunnlritg.webp cluster — kept: Himalayan Salt Soap
  "6b1009d49dcb979ea3cda5a7",
  // txsnkzchqqkeupjly4op.webp cluster — kept: Himalayan Bath Salt 500g
  "6b1009d29dcb979ea3cda5a4",
  "6b1009cc9dcb979ea3cda5a2",
  "6b1009cc9dcb979ea3cda5a1",
  "6b1009cb9dcb979ea3cda5a0",
  // cqs7q7btmnfto4ua7cxc.webp cluster — kept: MONTARA Outdoor Cooking Gift Set
  "6b1009ca9dcb979ea3cda59d",
  "6b1009ca9dcb979ea3cda59c",
  "6b1009ca9dcb979ea3cda59b",
  // p8nnw8seyo5laujqgafg.webp cluster — kept: Himalayan Salt Cooking Plate
  "6b1009c99dcb979ea3cda59a",
  "6b1009c99dcb979ea3cda599",
  "6b1009c99dcb979ea3cda598",
  "6b1009c99dcb979ea3cda597",
  "6b1009c99dcb979ea3cda596",
  // ed5knm5c0daxwcmjgj4t.webp cluster — kept: Himalayan Pink Salt Premium Gift Jar
  "6b1009c89dcb979ea3cda594",
  "6b1009c89dcb979ea3cda592",
  "6b1009c89dcb979ea3cda591",
  "6b1009c89dcb979ea3cda590",
  "6b1009c79dcb979ea3cda58e",
  "6b1009c79dcb979ea3cda58d",
  "6b1009c79dcb979ea3cda58c",
  "6b1009c69dcb979ea3cda58b",
];

async function main() {
  await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
  console.log("Connected.");

  const all = await Product.find().lean();
  fs.writeFileSync("dedupe-backup.json", JSON.stringify(all, null, 2));
  console.log(`Backed up ${all.length} products to dedupe-backup.json`);

  const toDelete = await Product.find({ _id: { $in: DELETE_IDS } }).lean();
  if (toDelete.length !== DELETE_IDS.length) {
    console.warn(`Expected ${DELETE_IDS.length} matches, found ${toDelete.length} — check IDs before deleting.`);
  }

  const result = await Product.deleteMany({ _id: { $in: DELETE_IDS } });
  console.log(`Deleted ${result.deletedCount} products.`);

  const remaining = await Product.countDocuments();
  console.log(`Remaining: ${remaining}`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
