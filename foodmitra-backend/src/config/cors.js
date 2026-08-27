// ==========================================
// CORS whitelist (Phase 4 / infra table — was `cors({ origin: true,
// credentials: true })`, which reflects ANY request origin back with
// credentials allowed. Combined with `credentials: true`, that means any
// website on the internet could make authenticated-looking requests
// on behalf of a logged-in user's browser. This replaces it with an
// explicit allowlist read from ALLOWED_ORIGINS.
// ==========================================

const parseAllowedOrigins = () => {
  const raw = process.env.ALLOWED_ORIGINS;
  if (!raw || !raw.trim()) {
    // Sensible dev defaults: the three Vite dev servers' default ports.
    // Always overridden in production via ALLOWED_ORIGINS in .env.
    return [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5175",
      "http://localhost:5172", // user-side server.ts dev port
    ];
  }
  return raw.split(",").map((o) => o.trim()).filter(Boolean);
};

const allowedOrigins = parseAllowedOrigins();

export const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (curl, server-to-server, mobile apps)
    // which don't send an Origin header at all.
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
};

export default corsOptions;
