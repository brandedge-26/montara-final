import rateLimit from "express-rate-limit";

// A generous backstop against generic scraping/abuse across the whole API —
// not meant to bother a real shopper, just to cap a runaway client or bot.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

// Tighter limit for credential-guessing-sensitive endpoints (login/signup) —
// 20 attempts per IP per 15 minutes is enough for a real user who mistypes a
// password a few times, but makes brute-forcing a single account impractical.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, statusCode: 429, message: "Too many attempts. Please try again later.", errors: [] },
});
