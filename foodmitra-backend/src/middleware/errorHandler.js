// ==========================================
// Centralized error handling (Phase 4 / issue #5).
//
// Before this, the app only had a 404 handler — any thrown/rejected error
// in a route fell through to Express's default HTML error page instead of
// the {success, message} JSON shape every frontend expects, and there was
// no process-level safety net at all (see server.js for the
// uncaughtException / unhandledRejection handlers that pair with this).
// ==========================================

// Small helper for controllers that want to throw a specific HTTP status
// without hand-rolling `const err = new Error(...); err.status = ...`
// everywhere. Existing controllers already use the plain pattern (e.g.
// coupon.controller.js's validateCouponForOrder) — this middleware reads
// `err.status` either way, so both styles keep working.
export class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
    this.isOperational = true;
  }
}

// Wraps an async route/controller so a rejected promise is forwarded to
// next(err) instead of becoming an unhandled rejection. Optional to use —
// existing controllers all have their own try/catch already, so this is
// mainly for new Phase 4 code and any future controllers.
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// 404 — replaces the inline handler that used to live in app.js.
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

// Must be registered LAST, after every route and after notFoundHandler,
// and must keep the (err, req, res, next) 4-arg signature or Express won't
// treat it as an error handler.
export const errorHandler = (err, req, res, next) => {
  // Known/expected shapes first.
  let status = err.status || err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Prisma known-error codes -> friendlier status/message instead of a raw
  // 500 + stack-trace-shaped message leaking table/column names.
  if (err.code === "P2002") {
    status = 409;
    message = "A record with this value already exists";
  } else if (err.code === "P2025") {
    status = 404;
    message = "Record not found";
  } else if (err.name === "MulterError") {
    status = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File too large"
        : err.code === "LIMIT_UNEXPECTED_FILE" || err.message?.includes("Only")
        ? err.message
        : "File upload error";
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401;
    message = "Invalid or expired token";
  } else if (typeof err.message === "string" && err.message.includes("not allowed by CORS")) {
    status = 403;
  }

  // Never leak a raw stack/message for unexpected 5xx errors in production;
  // do log it server-side so it's debuggable.
  const isServerError = status >= 500;
  if (isServerError) {
    // eslint-disable-next-line no-console
    console.error(`[error] ${req.method} ${req.originalUrl} ->`, err);
  }

  res.status(status).json({
    success: false,
    message:
      isServerError && process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : message,
  });
};
