import prisma from "../config/prisma.js";
import { broadcastToVendor, broadcastToAdmins } from "./sse.js";

// ==========================================
// Central place to fire Notification / AdminNotification inserts.
// Previously these models existed with full list/read/delete routes but
// nothing anywhere ever called .create() on them, so the vendor and admin
// notification pages were always empty (fixed in Phase 2). Call these from
// any controller where a vendor or admin should be told something happened.
//
// Phase 3 update: in addition to writing the DB row, these now also push
// the notification live over SSE to any open vendor/admin dashboard
// (utils/sse.js). Every existing call site (vendor signup, vendor
// approval/suspension, new order, new review, payout approval, new support
// ticket) gets real-time delivery for free — nothing in those 5 controllers
// needed to change.
// ==========================================

export const notifyVendor = async (vendorId, { title, message, type = "INFO" }) => {
  try {
    if (!vendorId) return null;
    const notification = await prisma.notification.create({
      data: { vendorId, title, message, type },
    });
    broadcastToVendor(vendorId, "notification", notification);
    return notification;
  } catch (error) {
    // Notification failures should never break the primary action
    // (placing an order, approving a vendor, etc.) that triggered them.
    console.error("notifyVendor failed:", error);
    return null;
  }
};

export const notifyAdmins = async ({ title, message, type = "INFO" }) => {
  try {
    const notification = await prisma.adminNotification.create({
      data: { title, message, type },
    });
    broadcastToAdmins("notification", notification);
    return notification;
  } catch (error) {
    console.error("notifyAdmins failed:", error);
    return null;
  }
};
