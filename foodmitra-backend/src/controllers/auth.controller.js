import bcrypt from "bcrypt";
import crypto from "crypto";
import prisma from "../config/prisma.js";
import { sendPasswordResetEmail } from "../utils/mailer.js";
import { notifyAdmins } from "../utils/notify.js";
import {
  signAccessToken,
  createRefreshToken,
  rotateRefreshToken,
  deleteRefreshToken,
} from "../utils/jwt.js";

const fileUrl = (req, file) => {
  if (!file) return null;
  return `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
};

// ==========================================
// VENDOR: POST /api/auth/signup  (multipart/form-data)
// ==========================================
export const vendorSignup = async (req, res) => {
  try {
    const {
      fullName,
      mobileNumber,
      email,
      password,
      businessName,
      businessType,
      gstNumber,
      fssaiNumber,
      address,
      city,
      state,
      pincode,
      accountHolderName,
      bankName,
      accountNumber,
      ifscCode,
      upiId,
    } = req.body;

    if (!email || !password || !fullName || !businessName) {
      return res.status(400).json({
        success: false,
        message: "fullName, email, password and businessName are required",
      });
    }

    const existing = await prisma.vendor.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const normalizedGstNumber = typeof gstNumber === "string" ? gstNumber.trim() || null : null;
    const hashedPassword = await bcrypt.hash(password, 10);

    const vendor = await prisma.vendor.create({
      data: {
        email,
        password: hashedPassword,
        name: fullName,
        fullName,
        mobileNumber,
        phone: mobileNumber,
        businessName,
        businessType,
        gstNumber: normalizedGstNumber,
        fssaiNumber,
        address,
        city,
        state,
        pincode,
        accountHolderName,
        bankName,
        accountNumber,
        ifscCode,
        upiId: upiId || null,
        status: "PENDING",
      },
    });

    // Create the vendor's restaurant shell up-front so restaurantId is ready
    // to use as soon as the vendor is approved.
    const restaurant = await prisma.restaurant.create({
      data: {
        vendorId: vendor.id,
        name: businessName,
        address: address || "",
        phone: mobileNumber || "",
        gstNumber: normalizedGstNumber,
        fssaiNumber,
        status: "CLOSED",
      },
    });

    // Persist uploaded KYC documents, if any
    const files = req.files || {};
    if (files.restaurantImage && files.restaurantImage[0]) {
      const imageUrl = fileUrl(req, files.restaurantImage[0]);
      await prisma.restaurant.update({
        where: { id: restaurant.id },
        data: { image: imageUrl },
      });
    }
    const docTypes = ["aadhaar", "pan", "gst", "fssai", "restaurantImage", "menu"];
    const docsToCreate = [];
    for (const type of docTypes) {
      const fileArr = files[type];
      if (fileArr && fileArr[0]) {
        const file = fileArr[0];
        docsToCreate.push({
          vendorId: vendor.id,
          type,
          fileName: file.originalname,
          url: fileUrl(req, file),
        });
      }
    }
    if (docsToCreate.length) {
      await prisma.vendorDocument.createMany({ data: docsToCreate });
    }

    await notifyAdmins({
      title: "New vendor signup",
      message: `${businessName} (${email}) has signed up and is awaiting approval.`,
      type: "VENDOR_SIGNUP",
    });

    return res.status(201).json({ success: true, data: { id: vendor.id } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: POST /api/auth/login
// ==========================================
export const vendorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const vendor = await prisma.vendor.findUnique({
      where: { email },
      include: { Restaurant: true },
    });

    if (!vendor) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    if (vendor.status === "PENDING") {
      return res.status(403).json({
        success: false,
        message: "Account pending verification",
        data: { status: "PENDING" },
      });
    }

    if (vendor.status === "REJECTED") {
      return res.status(403).json({
        success: false,
        message: "Application rejected",
        data: { status: "REJECTED", reason: vendor.rejectionReason || null },
      });
    }

    if (vendor.status === "SUSPENDED") {
      return res.status(403).json({
        success: false,
        message: "Account suspended",
        data: { status: "SUSPENDED" },
      });
    }

    const accessToken = signAccessToken({ id: vendor.id, email: vendor.email }, "vendor");
    const refreshToken = await createRefreshToken({ vendorId: vendor.id });

    const restaurant = vendor.Restaurant?.[0];

    return res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        vendor: {
          id: vendor.id,
          restaurantId: restaurant?.id || null,
          email: vendor.email,
          name: vendor.name,
          businessName: vendor.businessName,
          status: "ACTIVE",
        },
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// SHARED: POST /api/auth/refresh  { refreshToken? } (cookie or body)
// Works for vendor + customer since token owner is stored on the record.
// ==========================================
export const refreshToken = async (req, res) => {
  try {
    const token = req.body?.refreshToken || req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: "Refresh token missing" });
    }

    const record = await rotateRefreshToken(token);
    if (!record) {
      return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
    }

    let accessToken;
    if (record.vendorId) {
      accessToken = signAccessToken({ id: record.vendorId }, "vendor");
    } else if (record.customerId) {
      accessToken = signAccessToken({ id: record.customerId }, "customer");
    } else if (record.adminId) {
      accessToken = signAccessToken({ id: record.adminId }, "admin");
    } else {
      return res.status(401).json({ success: false, message: "Invalid refresh token" });
    }

    return res.json({ success: true, data: { accessToken } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// SHARED: POST /api/auth/logout  { refreshToken }
// ==========================================
export const logout = async (req, res) => {
  try {
    const { refreshToken: token } = req.body || {};
    if (token) await deleteRefreshToken(token);
    return res.json({ success: true, message: "Logged out" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/auth/customer/register
// ==========================================
export const customerRegister = async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: "name, email and password are required" });
    }

    const existing = await prisma.customer.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const customer = await prisma.customer.create({
      data: { email, password: hashedPassword, name, phone },
    });

    return res.status(201).json({
      success: true,
      data: { id: customer.id, name: customer.name, email: customer.email },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/auth/customer/login
// ==========================================
export const customerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const customer = await prisma.customer.findUnique({ where: { email } });
    if (!customer) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    if (customer.blocked) {
      return res.status(403).json({ success: false, message: "Your account has been blocked" });
    }

    const accessToken = signAccessToken({ id: customer.id, email: customer.email }, "customer");
    const refreshTok = await createRefreshToken({ customerId: customer.id });

    return res.json({
      success: true,
      data: {
        accessToken,
        refreshToken: refreshTok,
        user: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          rewardPoints: customer.rewardPoints,
        },
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/auth/customer/forgot-password
// Generates a real, single-use reset token and "sends" it (see utils/mailer.js).
// Always responds with the same generic message regardless of whether the
// email is registered, so this endpoint can't be used to enumerate accounts.
// ==========================================
export const customerForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "email is required" });
    }

    const genericResponse = {
      success: true,
      message: "If that email is registered, a password reset link has been sent.",
    };

    const customer = await prisma.customer.findUnique({ where: { email } });
    if (!customer) {
      // Don't reveal whether the account exists.
      return res.json(genericResponse);
    }

    // Invalidate any previous outstanding reset tokens for this email.
    await prisma.passwordReset.deleteMany({ where: { email } });

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.passwordReset.create({
      data: { email, token, expiresAt },
    });

    const appUrl = process.env.CUSTOMER_APP_URL || "http://localhost:5173";
    const resetLink = `${appUrl}/reset-password?token=${token}`;
    await sendPasswordResetEmail(email, resetLink);

    return res.json(genericResponse);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/auth/customer/reset-password
// Consumes a token issued by forgot-password and sets a new password.
// ==========================================
export const customerResetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res
        .status(400)
        .json({ success: false, message: "token and newPassword are required" });
    }
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: "Password must be at least 6 characters" });
    }

    const resetRecord = await prisma.passwordReset.findUnique({ where: { token } });
    if (!resetRecord) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
    }
    if (resetRecord.expiresAt < new Date()) {
      await prisma.passwordReset.delete({ where: { token } });
      return res.status(400).json({ success: false, message: "This reset link has expired. Please request a new one." });
    }

    const customer = await prisma.customer.findUnique({ where: { email: resetRecord.email } });
    if (!customer) {
      await prisma.passwordReset.delete({ where: { token } });
      return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.customer.update({
      where: { id: customer.id },
      data: { password: hashedPassword },
    });

    // Token is single-use — clean up any reset tokens left for this email.
    await prisma.passwordReset.deleteMany({ where: { email: resetRecord.email } });

    return res.json({ success: true, message: "Password reset successfully. Please sign in." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
