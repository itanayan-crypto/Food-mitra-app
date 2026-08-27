import prisma from "../config/prisma.js";

export const getSettings = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    let settings = await prisma.restaurantSettings.findUnique({ where: { restaurantId } });
    if (!settings) {
      settings = await prisma.restaurantSettings.create({ data: { restaurantId } });
    }

    const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });

    return res.json({ success: true, data: { ...settings, restaurant } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { restaurantId } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const { emailNotifications, smsNotifications, autoAcceptOrders, ...restaurantFields } = req.body;

    const settings = await prisma.restaurantSettings.upsert({
      where: { restaurantId },
      update: {
        ...(emailNotifications !== undefined && { emailNotifications }),
        ...(smsNotifications !== undefined && { smsNotifications }),
        ...(autoAcceptOrders !== undefined && { autoAcceptOrders }),
      },
      create: {
        restaurantId,
        emailNotifications: emailNotifications ?? true,
        smsNotifications: smsNotifications ?? true,
        autoAcceptOrders: autoAcceptOrders ?? false,
      },
    });

    // Allow updating a handful of restaurant-level fields (status/workingHours/etc.) too
    const allowedRestaurantFields = ["status", "workingHours", "name", "address", "phone"];
    const restaurantUpdate = {};
    for (const key of allowedRestaurantFields) {
      if (restaurantFields[key] !== undefined) restaurantUpdate[key] = restaurantFields[key];
    }
    if (Object.keys(restaurantUpdate).length) {
      await prisma.restaurant.update({ where: { id: restaurantId }, data: restaurantUpdate });
    }

    return res.json({ success: true, data: settings });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
