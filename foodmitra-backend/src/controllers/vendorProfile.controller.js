import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

const fileUrl = (req, file) => {
  if (!file) return null;
  return `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
};

export const getVendorProfile = async (req, res) => {
  try {
    const vendor = req.vendor;
    const restaurant = await prisma.restaurant.findFirst({ where: { vendorId: vendor.id } });
    return res.json({
      success: true,
      data: {
        id: vendor.id,
        restaurantId: restaurant?.id || null,
        email: vendor.email,
        name: vendor.name,
        fullName: vendor.fullName,
        mobileNumber: vendor.mobileNumber,
        phone: vendor.phone,
        businessName: vendor.businessName,
        businessType: vendor.businessType,
        gstNumber: vendor.gstNumber,
        fssaiNumber: vendor.fssaiNumber,
        address: vendor.address,
        city: vendor.city,
        state: vendor.state,
        pincode: vendor.pincode,
        status: vendor.status,
        restaurant,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const updateVendorProfile = async (req, res) => {
  try {
    const vendor = req.vendor;
    const { name, email, phone, address, city, state, pincode, businessName, restaurantImage } = req.body;

    const vendorData = {
      ...(name && { name }),
      ...(email && { email }),
      ...(phone && { phone, mobileNumber: phone }),
      ...(address && { address }),
      ...(city && { city }),
      ...(state && { state }),
      ...(pincode && { pincode }),
      ...(businessName && { businessName }),
    };

    const updated = await prisma.vendor.update({
      where: { id: vendor.id },
      data: vendorData,
    });

    const restaurantImageUrl = req.file ? fileUrl(req, req.file) : restaurantImage;
    if (restaurantImageUrl) {
      await prisma.restaurant.updateMany({
        where: { vendorId: vendor.id },
        data: { image: restaurantImageUrl },
      });
    }

    return res.json({ success: true, data: updated });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const changeVendorPassword = async (req, res) => {
  try {
    const vendor = req.vendor;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "currentPassword and newPassword are required" });
    }

    const isMatch = await bcrypt.compare(currentPassword, vendor.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.vendor.update({ where: { id: vendor.id }, data: { password: hashed } });

    return res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getVendorActivityLogs = async (req, res) => {
  try {
    const logs = await prisma.activityLog.findMany({
      where: { vendorId: req.vendor.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return res.json({ success: true, data: logs });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
