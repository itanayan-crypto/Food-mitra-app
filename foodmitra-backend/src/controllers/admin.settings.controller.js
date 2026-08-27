import prisma from "../config/prisma.js";

// GET /api/admin/settings
export const getAdminSettings = async (req, res) => {
  try {
    let settings = await prisma.platformSettings.findFirst();
    if (!settings) {
      settings = await prisma.platformSettings.create({ data: {} });
    }
    return res.json({ success: true, data: settings });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PUT /api/admin/settings/update
export const updateAdminSettings = async (req, res) => {
  try {
    let settings = await prisma.platformSettings.findFirst();
    const {
      commissionRate,
      deliveryFee,
      serviceChargePercent,
      gstPercent,
      supportEmail,
      supportPhone,
      maintenanceMode,
    } = req.body;

    const data = {
      ...(commissionRate !== undefined && { commissionRate: Number(commissionRate) }),
      ...(deliveryFee !== undefined && { deliveryFee: Number(deliveryFee) }),
      ...(serviceChargePercent !== undefined && { serviceChargePercent: Number(serviceChargePercent) }),
      ...(gstPercent !== undefined && { gstPercent: Number(gstPercent) }),
      ...(supportEmail !== undefined && { supportEmail }),
      ...(supportPhone !== undefined && { supportPhone }),
      ...(maintenanceMode !== undefined && { maintenanceMode: Boolean(maintenanceMode) }),
    };

    if (!settings) {
      settings = await prisma.platformSettings.create({ data });
    } else {
      settings = await prisma.platformSettings.update({ where: { id: settings.id }, data });
    }

    return res.json({ success: true, data: settings });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/notifications
export const listAdminNotifications = async (req, res) => {
  try {
    const notifications = await prisma.adminNotification.findMany({ orderBy: { createdAt: "desc" } });
    return res.json({ success: true, data: notifications });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PUT /api/admin/notifications/read-all
export const markAllAdminNotificationsRead = async (req, res) => {
  try {
    await prisma.adminNotification.updateMany({ where: { isRead: false }, data: { isRead: true } });
    return res.json({ success: true, message: "All notifications marked as read" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
