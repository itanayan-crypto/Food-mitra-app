import express from "express";
import cors from "cors";
import request from "supertest";

// corsOptions reads ALLOWED_ORIGINS at import time, so set the env var
// before importing it fresh for each scenario.
const loadCorsOptions = async (allowedOrigins) => {
  process.env.ALLOWED_ORIGINS = allowedOrigins;
  const mod = await import(`../src/config/cors.js?t=${Date.now()}`);
  return mod.default;
};

const buildApp = (corsOptions) => {
  const app = express();
  app.use(cors(corsOptions));
  app.get("/ping", (req, res) => res.json({ ok: true }));
  // cors() calls next(err) on rejection; without an error handler Express's
  // default kicks in, which is fine for this test — we only assert status.
  app.use((err, req, res, next) => res.status(403).json({ success: false }));
  return app;
};

describe("CORS allowlist", () => {
  it("allows a request from an origin on the allowlist", async () => {
    const corsOptions = await loadCorsOptions("http://localhost:5173");
    const app = buildApp(corsOptions);
    const res = await request(app).get("/ping").set("Origin", "http://localhost:5173");
    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  it("rejects a request from an origin NOT on the allowlist", async () => {
    const corsOptions = await loadCorsOptions("http://localhost:5173");
    const app = buildApp(corsOptions);
    const res = await request(app).get("/ping").set("Origin", "http://evil.example.com");
    expect(res.status).toBe(403);
  });

  it("allows requests with no Origin header (server-to-server / curl)", async () => {
    const corsOptions = await loadCorsOptions("http://localhost:5173");
    const app = buildApp(corsOptions);
    const res = await request(app).get("/ping");
    expect(res.status).toBe(200);
  });
});
