import express from "express";
import request from "supertest";
import {
  AppError,
  asyncHandler,
  notFoundHandler,
  errorHandler,
} from "../src/middleware/errorHandler.js";

const buildApp = (registerRoutes) => {
  const app = express();
  app.use(express.json());
  registerRoutes(app);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};

describe("notFoundHandler", () => {
  it("returns a JSON 404 for unknown routes instead of Express's default HTML page", async () => {
    const app = buildApp(() => {});
    const res = await request(app).get("/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      message: "Route GET /does-not-exist not found",
    });
  });
});

describe("errorHandler", () => {
  it("uses AppError's status and message", async () => {
    const app = buildApp((app) => {
      app.get("/boom", () => {
        throw new AppError("Coupon expired", 400);
      });
    });
    const res = await request(app).get("/boom");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ success: false, message: "Coupon expired" });
  });

  it("catches rejected promises via asyncHandler instead of hanging/crashing", async () => {
    const app = buildApp((app) => {
      app.get(
        "/async-boom",
        asyncHandler(async () => {
          throw new AppError("Not found", 404);
        })
      );
    });
    const res = await request(app).get("/async-boom");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("maps a Prisma unique-constraint error (P2002) to 409", async () => {
    const app = buildApp((app) => {
      app.get("/dupe", () => {
        const err = new Error("Unique constraint failed");
        err.code = "P2002";
        throw err;
      });
    });
    const res = await request(app).get("/dupe");
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/i);
  });

  it("maps a Prisma not-found error (P2025) to 404", async () => {
    const app = buildApp((app) => {
      app.get("/missing", () => {
        const err = new Error("Record to update not found");
        err.code = "P2025";
        throw err;
      });
    });
    const res = await request(app).get("/missing");
    expect(res.status).toBe(404);
  });

  it("maps expired/invalid JWT errors to 401", async () => {
    const app = buildApp((app) => {
      app.get("/jwt", () => {
        const err = new Error("jwt expired");
        err.name = "TokenExpiredError";
        throw err;
      });
    });
    const res = await request(app).get("/jwt");
    expect(res.status).toBe(401);
  });

  it("hides raw error messages for unhandled 5xx errors in production", async () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    const app = buildApp((app) => {
      app.get("/crash", () => {
        throw new Error("leaked db connection string or stack detail");
      });
    });
    const res = await request(app).get("/crash");
    process.env.NODE_ENV = original;
    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Internal Server Error");
    expect(res.body.message).not.toMatch(/connection string/);
  });

  it("shows the real error message for 5xx errors outside production (dev/test)", async () => {
    const app = buildApp((app) => {
      app.get("/crash-dev", () => {
        throw new Error("helpful dev-only detail");
      });
    });
    const res = await request(app).get("/crash-dev");
    expect(res.status).toBe(500);
    expect(res.body.message).toBe("helpful dev-only detail");
  });
});
