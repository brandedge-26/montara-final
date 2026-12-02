import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";
import authRouter from "./routes/auth.routes.js";
import adminRouter from "./routes/admin.routes.js";
import adminOrdersRouter from "./routes/adminOrders.routes.js";
import adminCustomersRouter from "./routes/adminCustomers.routes.js";
import adminReviewsRouter from "./routes/adminReviews.routes.js";
import adminNotificationsRouter from "./routes/adminNotifications.routes.js";
import adminPromoCodesRouter from "./routes/adminPromoCodes.routes.js";
import adminProductsRouter from "./routes/adminProducts.routes.js";
import orderRouter from "./routes/order.routes.js";
import wishlistRouter from "./routes/wishlist.routes.js";
import reviewRouter from "./routes/review.routes.js";
import promoCodeRouter from "./routes/promoCode.routes.js";
import productRouter from "./routes/product.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Behind a reverse proxy/load balancer (Render, Railway, Vercel's edge, etc.)
// in production, Express otherwise sees the proxy's own IP for every
// request — trusting the first hop gives rate-limiting (and anything else
// that reads req.ip) the real client address instead.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    // This API is consumed by two other apps on separate origins (the
    // storefront + admin panel) and serves images (/uploads/*) that those
    // apps embed via plain <img> tags — helmet's default same-origin CORP
    // header would make browsers block that cross-origin image loading.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// CORS_ORIGIN is comma-separated — the storefront and the admin panel run
// on different ports in dev and both need to send credentialed requests.
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true, // required so the browser will send/receive the httpOnly cookies
  }),
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use("/api/v1", apiLimiter);

// Uploaded product images — multer (see middlewares/upload.middleware.js)
// writes here; served as plain static files at /uploads/<file>.
app.use("/uploads", express.static(path.join(__dirname, "../public/uploads")));

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({ success: true, message: "OK" });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/admin/orders", adminOrdersRouter);
app.use("/api/v1/admin/customers", adminCustomersRouter);
app.use("/api/v1/admin/reviews", adminReviewsRouter);
app.use("/api/v1/admin/notifications", adminNotificationsRouter);
app.use("/api/v1/admin/promo-codes", adminPromoCodesRouter);
app.use("/api/v1/admin/products", adminProductsRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/wishlist", wishlistRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/promo-codes", promoCodeRouter);
app.use("/api/v1/products", productRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
