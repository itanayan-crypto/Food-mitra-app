import prisma from "../config/prisma.js";
import { serializeRestaurant } from "../utils/serializers.js";

// GET /api/restaurants — public, used by the customer (user-side) app
export const listRestaurants = async (req, res) => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      where: { status: { not: "CLOSED_PERMANENTLY" } },
      include: {
        Category: {
          include: { Product: { where: { status: "ACTIVE", moderationStatus: "APPROVED" } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      success: true,
      data: { restaurants: restaurants.map(serializeRestaurant) },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/restaurants/:id
export const getRestaurant = async (req, res) => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: req.params.id },
      include: {
        Category: {
          include: { Product: { where: { status: "ACTIVE", moderationStatus: "APPROVED" } } },
        },
      },
    });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }
    return res.json({ success: true, data: serializeRestaurant(restaurant) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
