import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import corsOptions from "./config/cors.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimiter.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";
import { requestLogger, requestLoggerStdout } from "./utils/logger.js";

import authRoutes from "./routes/auth.routes.js";
import orderRoutes from "./routes/order.routes.js";
import restaurantRoutes from "./routes/restaurant.routes.js";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import couponRoutes from "./routes/coupon.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import reportRoutes from "./routes/report.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import vendorNotificationRoutes from "./routes/vendorNotification.routes.js";
import vendorProfileRoutes from "./routes/vendorProfile.routes.js";
import vendorDashboardRoutes from "./routes/vendorDashboard.routes.js";
import geminiRoutes from "./routes/gemini.routes.js";
import syncRoutes from "./routes/sync.routes.js";
import supportRoutes from "./routes/support.routes.js";
import groupOrderRoutes from "./routes/groupOrder.routes.js";

import adminRoutes from "./routes/admin.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

dotenv.config();

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "FoodMitra API",
      version: "1.0.0",
      description: "FoodMitra Backend API Documentation",
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
      },
    ],
  },
  apis: ["./src/routes/**/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Always return fresh responses during development instead of 304 cache
// revalidation responses from the browser.
app.disable("etag");
app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

// Trust the first proxy hop (Render/Railway/Nginx/etc all sit in front of
// the app in production) so req.ip / rate-limiting keys reflect the real
// client IP instead of the proxy's.
app.set("trust proxy", 1);

// ==========================================
// Middlewares
// ==========================================
// Security headers (Phase 4 / infra table — was missing helmet entirely).
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
// CORS whitelist (Phase 4 — replaces the old `origin: true` reflect-all).
app.use(cors(corsOptions));
// HTTP access logging (Phase 4 — was console.error only, no request log).
app.use(requestLogger);
if (requestLoggerStdout) app.use(requestLoggerStdout);
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
// General API rate limit backstop (Phase 4 — was completely absent).
app.use("/api", apiLimiter);

// ==========================================
// Customer / shared routes
// ==========================================
// Tighter rate limit specifically on the brute-force-able auth surface
// (login/signup/forgot-password), stacked on top of the general limiter.
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/gemini", geminiRoutes);
app.use("/api/sync", syncRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/group-orders", groupOrderRoutes);

// ==========================================
// Vendor routes (unprefixed — matches vendor-side hooks.js)
// ==========================================
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/notifications", vendorNotificationRoutes);
app.use("/api/profile", vendorProfileRoutes);
app.use("/api/dashboard", vendorDashboardRoutes);

// ==========================================
// Admin routes
// ==========================================
app.use("/api/admin", adminRoutes);
app.use("/api/admin/dashboard", dashboardRoutes);

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FoodMitra Backend API is Running 🚀",
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler (Phase 4 / issue #5) — MUST be last. Any error
// thrown or passed to next(err) anywhere above (including from
// asyncHandler-wrapped routes, CORS rejections, and Multer file-filter
// errors) lands here instead of falling through to Express's default HTML
// error page.
app.use(errorHandler);

export default app;
