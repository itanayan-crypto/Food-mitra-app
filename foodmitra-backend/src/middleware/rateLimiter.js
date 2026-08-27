import rateLimit from "express-rate-limit";

// ==========================================
// Rate limiting (Phase 4 / infra table — "Login endpoints are unprotected
// against brute-force attempts").
//
// Two tiers:
//  - authLimiter: tight, applied only to login/signup/password-reset
//    endpoints, since those are the brute-force / credential-stuffing /
//    enumeration targets.
//  - apiLimiter: looser, applied to the whole /api surface as a general
//    abuse backstop. SSE routes (/api/sync/*) are exempted below since a
//    long-lived stream connection is a single request, not repeated hits.
// ==========================================

const windowFromEnv = (envVar, fallbackMinutes) => {
  const minutes = Number(process.env[envVar]);
  return (Number.isFinite(minutes) && minutes > 0 ? minutes : fallbackMinutes) * 60 * 1000;
};

const jsonRateLimitHandler = (req, res) => {
  res.status(429).json({
    success: false,
    message: "Too many requests. Please try again later.",
  });
};

export const authLimiter = rateLimit({
  windowMs: windowFromEnv("AUTH_RATE_LIMIT_WINDOW_MIN", 15),
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonRateLimitHandler,
  // Keyed by IP + the email in the body when present, so one bad actor
  // hammering many different accounts from one IP is still caught by the
  // IP-only bucket, but two different real users behind the same NAT/office
  // IP don't lock each other out as easily.
  keyGenerator: (req) => {
    const email = req.body?.email;
    return email ? `${req.ip}:${String(email).toLowerCase()}` : req.ip;
  },
});

export const apiLimiter = rateLimit({
  windowMs: windowFromEnv("API_RATE_LIMIT_WINDOW_MIN", 15),
  max: Number(process.env.API_RATE_LIMIT_MAX) || 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonRateLimitHandler,
  // /sync/* (customer/vendor/admin dashboards) and group-order room
  // streams are long-lived SSE connections — one request each, not
  // repeated hits — so they're exempt from the same general-abuse limit
  // that governs ordinary request/response API calls.
  skip: (req) => req.path.startsWith("/sync/") || /^\/group-orders\/[^/]+\/stream$/.test(req.path),
});

// Tighter limit specifically for the MitraAI chat endpoint (/api/gemini/chat).
// Each request can trigger a paid LLM call (plus tool-driven DB queries), so
// this sits on top of apiLimiter as a cost-control backstop distinct from
// general abuse protection. Keyed by customer id when logged in, else IP, so
// one guest device can't exhaust a shared-IP budget for logged-in users.
export const chatLimiter = rateLimit({
  windowMs: windowFromEnv("CHAT_RATE_LIMIT_WINDOW_MIN", 5),
  max: Number(process.env.CHAT_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonRateLimitHandler,
  keyGenerator: (req) => req.customer?.id || req.ip,
});
