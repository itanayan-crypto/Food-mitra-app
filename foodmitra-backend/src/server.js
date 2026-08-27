import app from "./app.js";
import { logger } from "./utils/logger.js";

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
});

// ==========================================
// Crash-proofing (Phase 4 / issue #5 + #16).
//
// Before this, an unhandled error anywhere (a rejected promise not caught
// by a route's try/catch, a bug in a background job, etc.) could crash the
// whole Node process with no warning — silently dropping every open SSE
// connection at once (every vendor/admin/customer dashboard currently
// streaming would just stop receiving updates with no reconnect signal
// until the client's own retry timer kicked in).
//
// These handlers don't make the app immune to bugs, but they turn a silent
// crash into a logged one, and give in-flight requests a chance to finish
// via a graceful shutdown instead of being cut off mid-response.
// ==========================================

let shuttingDown = false;

const shutdown = (signal, exitCode) => {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.warn(`${signal} received — shutting down gracefully`);

  server.close(() => {
    logger.info("HTTP server closed. Exiting.");
    process.exit(exitCode);
  });

  // Safety valve: if connections (e.g. long-lived SSE streams) don't close
  // on their own in time, force-exit instead of hanging forever.
  setTimeout(() => {
    logger.error("Forced shutdown after 10s timeout");
    process.exit(exitCode);
  }, 10_000).unref();
};

// Deploy/orchestrator-initiated shutdown (Docker stop, Railway/Render
// redeploy, Ctrl+C locally) — exit cleanly, not an error.
process.on("SIGTERM", () => shutdown("SIGTERM", 0));
process.on("SIGINT", () => shutdown("SIGINT", 0));

// A truly unexpected synchronous throw that escaped every try/catch. Per
// Node's own guidance this process is now in an undefined state, so the
// correct move is to log it and exit — not keep serving requests — but we
// still attempt a graceful HTTP close first so in-flight requests aren't
// abruptly dropped.
process.on("uncaughtException", (err) => {
  logger.error("Uncaught Exception:", err);
  shutdown("uncaughtException", 1);
});

// A rejected promise with no .catch(). Most of this codebase's controllers
// already have try/catch around their async logic, so in practice this is
// most likely to fire from a bug in new code, a missing await, or a
// third-party dependency — logging it loudly here beats it disappearing
// into Node's default (which, depending on Node version, can itself crash
// the process anyway) or into `[object Object]` in a shared console.
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection:", reason);
  shutdown("unhandledRejection", 1);
});
