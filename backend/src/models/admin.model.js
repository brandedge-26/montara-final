import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Deliberately its own collection ("admins"), separate from the customer
// "users" collection — admin sessions use their own JWT secrets too (see
// admin.controller.js), so a compromised customer account can never be
// used to reach admin-only routes.
const adminSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    // Which notification types this admin wants to see in the Notifications
    // page — purely a display filter; the Notification documents themselves
    // stay global (see notify() in utils/notify.js), un-targeted at a
    // specific admin.
    notificationPrefs: {
      order_placed: { type: Boolean, default: true },
      order_cancelled: { type: Boolean, default: true },
      user_joined: { type: Boolean, default: true },
    },
  },
  { timestamps: true, collection: "admins" },
);

adminSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

adminSchema.methods.isPasswordCorrect = async function isPasswordCorrect(
  candidatePassword,
) {
  return bcrypt.compare(candidatePassword, this.password);
};

adminSchema.methods.generateAccessToken = function generateAccessToken() {
  return jwt.sign(
    { _id: this._id, email: this.email, name: this.name, role: "admin" },
    process.env.ADMIN_ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ADMIN_ACCESS_TOKEN_EXPIRY },
  );
};

adminSchema.methods.generateRefreshToken = function generateRefreshToken() {
  return jwt.sign(
    { _id: this._id, role: "admin" },
    process.env.ADMIN_REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.ADMIN_REFRESH_TOKEN_EXPIRY },
  );
};

adminSchema.statics.hashToken = function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const Admin = mongoose.model("Admin", adminSchema);
