import morgan from "morgan";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// ==========================================
// Logging (Phase 4 / infra table — previously only ad-hoc console.error
// calls scattered through controllers, no request logging at all).
//
// Kept intentionally simple: morgan for HTTP access logs (console in dev,
// console + rotating-by-date file in production), plus a tiny `logger`
// object so controllers can log structured info/warn/error without every
// file reaching for a different pattern. This is NOT a replacement for a
// full observability stack (Winston + a log shipper, Sentry, etc.) — it's
// the minimum needed so "what happened in prod" is answerable from the
// filesystem instead of nothing.
// ==========================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logsDir = path.join(__dirname, "..", "..", "logs");

let fileStream = null;
if (process.env.NODE_ENV === "production") {
  if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);
  fileStream = fs.createWriteStream(path.join(logsDir, `access-${today}.log`), {
    flags: "a",
  });
}

// Access log middleware — mount this in app.js.
export const requestLogger = morgan(
  process.env.NODE_ENV === "production" ? "combined" : "dev",
  fileStream ? { stream: fileStream } : undefined
);

// Also print combined-format lines to stdout in production even though the
// detailed log goes to file, so `docker logs` / platform log viewers still
// show something.
export const requestLoggerStdout =
  process.env.NODE_ENV === "production" ? morgan("combined") : null;

const timestamp = () => new Date().toISOString();

export const logger = {
  info: (...args) => console.log(`[${timestamp()}] [info]`, ...args),
  warn: (...args) => console.warn(`[${timestamp()}] [warn]`, ...args),
  error: (...args) => console.error(`[${timestamp()}] [error]`, ...args),
};

export default logger;
