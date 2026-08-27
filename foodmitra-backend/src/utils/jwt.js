import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import prisma from "../config/prisma.js";

const ACCESS_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const REFRESH_EXPIRES_DAYS = 30;

// role: "vendor" | "customer" | "admin" | "user"
export const signAccessToken = (payload, role) => {
  return jwt.sign({ ...payload, role }, process.env.JWT_SECRET, {
    expiresIn: ACCESS_EXPIRES_IN,
  });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

// Creates + persists a refresh token for the given owner type
export const createRefreshToken = async ({ vendorId, customerId, adminId, userId }) => {
  const token = uuidv4() + uuidv4();
  const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: {
      token,
      expiresAt,
      vendorId: vendorId || null,
      customerId: customerId || null,
      adminId: adminId || null,
      userId: userId || null,
    },
  });

  return token;
};

export const rotateRefreshToken = async (oldToken) => {
  const record = await prisma.refreshToken.findUnique({ where: { token: oldToken } });
  if (!record) return null;
  if (record.expiresAt < new Date()) {
    await prisma.refreshToken.delete({ where: { token: oldToken } }).catch(() => {});
    return null;
  }
  return record;
};

export const deleteRefreshToken = async (token) => {
  await prisma.refreshToken.deleteMany({ where: { token } });
};
