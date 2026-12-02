export const DB_NAME = process.env.DB_NAME || "montara";

const isProd = process.env.NODE_ENV === "production";

// Shared cookie options for both access & refresh token cookies.
// httpOnly -> JS on the frontend can never read/touch these (no localStorage, no document.cookie access).
// secure -> only sent over HTTPS once deployed (disabled automatically in local dev below).
// sameSite -> "lax" in dev, since localhost:3000/3002/8000 share the same
// registrable domain and only differ by port. In production the frontend,
// admin and backend typically live on three different domains, which makes
// these genuinely cross-site requests — "lax" cookies are NOT sent on
// cross-site fetch()/XHR calls (only on top-level navigations), which would
// silently break every authenticated request. "none" (paired with the
// secure:true above, which browsers require alongside it) fixes that.
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
};

// Admin cookies reuse the same shape, just under distinct names (see
// admin.controller.js) so an admin session can never collide with a
// customer session on the same browser.
export const ADMIN_COOKIE_OPTIONS = COOKIE_OPTIONS;
