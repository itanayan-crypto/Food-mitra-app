import { verifyAccessToken } from "../utils/jwt.js";
import prisma from "../config/prisma.js";

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.split(" ")[1];
};

// Requires a valid vendor JWT (role: vendor). Populates req.vendor
export const vendorAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: "Access token missing" });
    }
    const decoded = verifyAccessToken(token);
    if (decoded.role !== "vendor") {
      return res.status(403).json({ success: false, message: "Forbidden: vendor access only" });
    }
    const vendor = await prisma.vendor.findUnique({ where: { id: decoded.id } });
    if (!vendor) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (vendor.status === "SUSPENDED") {
      return res.status(403).json({ success: false, message: "Account suspended" });
    }
    req.vendor = vendor;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

// Requires a valid customer JWT (role: customer). Populates req.customer
export const customerAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: "Access token missing" });
    }
    const decoded = verifyAccessToken(token);
    if (decoded.role !== "customer") {
      return res.status(403).json({ success: false, message: "Forbidden: customer access only" });
    }
    const customer = await prisma.customer.findUnique({ where: { id: decoded.id } });
    if (!customer) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (customer.blocked) {
      return res.status(403).json({ success: false, message: "Your account has been blocked" });
    }
    req.customer = customer;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

// Accepts a customer token, but does not fail hard if missing (used for optional personalization)
export const optionalCustomerAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = verifyAccessToken(token);
    if (decoded.role === "customer") {
      const customer = await prisma.customer.findUnique({ where: { id: decoded.id } });
      if (customer) req.customer = customer;
    }
    next();
  } catch (error) {
    next();
  }
};

export default vendorAuth;
