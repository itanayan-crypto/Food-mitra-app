import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import prisma from "../config/prisma.js";

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!admin.active) {
      return res.status(403).json({
        success: false,
        message: "Admin account is inactive",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Phase 4 fix: sign role consistently as "admin" (matching what
    // /api/auth/refresh already does), and carry the admin's actual
    // business role (SUPERADMIN, SUPPORT, etc.) as a separate claim.
    // Previously this route signed `role: admin.role` while the shared
    // refresh endpoint signed `role: "admin"` — the same token field meant
    // two different things depending on which login path issued it. Nothing
    // currently gates on `decoded.role` for admin tokens (adminAuth.js just
    // resolves by id), so this is safe, but it removes a footgun for any
    // future role-based check — see sseAuth.js's resolveSseAdmin, which
    // already had to work around this.
    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin",
        adminRole: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      }
    );

    const refreshToken = uuidv4() + uuidv4();
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        adminId: admin.id,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return res.json({
      success: true,
      message: "Login successful",
      token,
      refreshToken,
      data: { accessToken: token, refreshToken, admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } },
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getProfile = async (req, res) => {
  return res.json({
    success: true,
    data: {
      id: req.admin.id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      active: req.admin.active,
    },
  });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const updated = await prisma.admin.update({
      where: { id: req.admin.id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
      },
    });
    return res.json({
      success: true,
      data: { id: updated.id, name: updated.name, email: updated.email, role: updated.role },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "currentPassword and newPassword are required" });
    }
    const isMatch = await bcrypt.compare(currentPassword, req.admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.admin.update({ where: { id: req.admin.id }, data: { password: hashed } });
    return res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const adminRefreshToken = async (req, res) => {
  try {
    const token = req.body?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: "Refresh token missing" });
    }
    const record = await prisma.refreshToken.findUnique({ where: { token } });
    if (!record || !record.adminId || record.expiresAt < new Date()) {
      return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
    }
    const admin = await prisma.admin.findUnique({ where: { id: record.adminId } });
    if (!admin) {
      return res.status(401).json({ success: false, message: "Invalid refresh token" });
    }
    const newToken = jwt.sign(
      { id: admin.id, email: admin.email, role: "admin", adminRole: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    return res.json({ success: true, data: { accessToken: newToken }, token: newToken });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const adminLogout = async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    }
    return res.json({ success: true, message: "Logged out" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};