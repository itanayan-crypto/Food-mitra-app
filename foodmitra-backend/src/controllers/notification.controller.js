import prisma from "../config/prisma.js";

export const listNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { vendorId: req.vendor.id },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ success: true, data: notifications });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { vendorId: req.vendor.id, isRead: false },
      data: { isRead: true },
    });
    return res.json({ success: true, message: "All notifications marked as read" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });
    return res.json({ success: true, data: notification });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    await prisma.notification.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: "Notification deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
