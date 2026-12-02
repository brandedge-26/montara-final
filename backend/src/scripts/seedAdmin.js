// Seeds the one admin account into its own "admins" collection.
// Run with: npm run seed:admin
import "dotenv/config";
import connectDB from "../config/db.js";
import mongoose from "mongoose";
import { Admin } from "../models/admin.model.js";

const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;
const name = process.env.SEED_ADMIN_NAME || "Montara Admin";

if (!email || !password) {
  console.error(
    "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set (see .env.example)",
  );
  process.exit(1);
}

// The .env.example ships an obviously-weak sample password for local dev
// convenience — refuse to seed a real deployment with it, or with anything
// short enough to be brute-forced in practice.
if (process.env.NODE_ENV === "production" && (password === "admin-123" || password.length < 12)) {
  console.error(
    "Refusing to seed in production with a weak/default SEED_ADMIN_PASSWORD. Set a long, unique password first.",
  );
  process.exit(1);
}

await connectDB();

const existing = await Admin.findOne({ email: email.toLowerCase().trim() });

if (existing) {
  console.log(`Admin "${email}" already exists — nothing to do.`);
} else {
  await Admin.create({ name, email, password });
  console.log(`Admin "${email}" created.`);
}

await mongoose.disconnect();
process.exit(0);
