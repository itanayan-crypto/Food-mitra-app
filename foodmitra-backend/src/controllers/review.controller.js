import prisma from "../config/prisma.js";
import { notifyVendor } from "../utils/notify.js";

// Resolve the logged-in vendor's own restaurant. Previously listReviews and
// reviewSummary trusted a `restaurantId` query param with no ownership
// check, so any authenticated vendor could read another vendor's reviews.
const getOwnRestaurantId = async (vendorId) => {
  const restaurant = await prisma.restaurant.findFirst({
    where: { vendorId },
    select: { id: true },
  });
  return restaurant?.id || null;
};

// ==========================================
// VENDOR: GET /api/reviews  — reviews for the logged-in vendor's own restaurant
// ==========================================
export const listReviews = async (req, res) => {
  try {
    const restaurantId = await getOwnRestaurantId(req.vendor.id);
    if (!restaurantId) {
      return res.json({ success: true, data: [] });
    }

    const reviews = await prisma.review.findMany({
      where: { Order: { restaurantId } },
      include: { Customer: true, ReviewReply: true, Order: true },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      success: true,
      data: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        customerName: r.Customer?.name,
        orderId: r.orderId,
        orderNumber: r.Order?.orderNumber,
        replies: r.ReviewReply,
      })),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: GET /api/reviews/summary — for the logged-in vendor's own restaurant
// ==========================================
export const reviewSummary = async (req, res) => {
  try {
    const restaurantId = await getOwnRestaurantId(req.vendor.id);
    if (!restaurantId) {
      return res.json({
        success: true,
        data: { totalReviews: 0, averageRating: 0, distribution: [1, 2, 3, 4, 5].map((star) => ({ star, count: 0 })) },
      });
    }

    const reviews = await prisma.review.findMany({ where: { Order: { restaurantId } } });
    const total = reviews.length;
    const avgRating = total ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;
    const distribution = [1, 2, 3, 4, 5].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }));

    return res.json({
      success: true,
      data: { totalReviews: total, averageRating: Number(avgRating.toFixed(2)), distribution },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: POST /api/reviews/:id/reply
// ==========================================
export const replyToReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;
    if (!reply) {
      return res.status(400).json({ success: false, message: "reply is required" });
    }

    // Make sure this review actually belongs to the vendor's own restaurant
    // before letting them attach a reply to it.
    const restaurantId = await getOwnRestaurantId(req.vendor.id);
    const review = await prisma.review.findUnique({
      where: { id },
      include: { Order: true },
    });
    if (!review || review.Order?.restaurantId !== restaurantId) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    const reviewReply = await prisma.reviewReply.create({
      data: { reviewId: id, vendorId: req.vendor.id, reply },
    });

    return res.status(201).json({ success: true, data: reviewReply });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// CUSTOMER: POST /api/reviews — create a review for a delivered order
// This is the piece that was entirely missing: models and vendor read/reply
// paths existed, but there was no way for a customer to actually submit one.
// ==========================================
export const createReview = async (req, res) => {
  try {
    const { orderId, productId, rating, comment } = req.body;

    if (!orderId || rating === undefined) {
      return res.status(400).json({ success: false, message: "orderId and rating are required" });
    }
    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: "rating must be an integer between 1 and 5" });
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.customerId !== req.customer.id) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    if (order.status !== "delivered") {
      return res.status(400).json({
        success: false,
        message: "You can only review an order after it has been delivered",
      });
    }

    const existing = await prisma.review.findFirst({ where: { orderId } });
    if (existing) {
      return res.status(409).json({ success: false, message: "You've already reviewed this order" });
    }

    const review = await prisma.review.create({
      data: {
        orderId,
        productId: productId || null,
        customerId: req.customer.id,
        rating: numericRating,
        comment: comment || null,
      },
    });

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: order.restaurantId },
      select: { vendorId: true, name: true },
    });
    if (restaurant) {
      await notifyVendor(restaurant.vendorId, {
        title: "New review received",
        message: `A customer left a ${numericRating}-star review on order #${order.orderNumber}.`,
        type: "NEW_REVIEW",
      });
    }

    return res.status(201).json({ success: true, data: review });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// PUBLIC: GET /api/reviews/public?restaurantId=&page=&limit=
// Lets the customer app show a restaurant's reviews before/without login.
// ==========================================
export const listPublicReviews = async (req, res) => {
  try {
    const { restaurantId, page = 1, limit = 10 } = req.query;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "restaurantId is required" });
    }

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { Order: { restaurantId } },
        include: { Customer: { select: { name: true } }, ReviewReply: true },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.review.count({ where: { Order: { restaurantId } } }),
    ]);

    const summaryReviews = await prisma.review.findMany({
      where: { Order: { restaurantId } },
      select: { rating: true },
    });
    const averageRating = summaryReviews.length
      ? Number((summaryReviews.reduce((s, r) => s + r.rating, 0) / summaryReviews.length).toFixed(2))
      : 0;

    return res.json({
      success: true,
      data: {
        items: reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt,
          customerName: r.Customer?.name || "FoodMitra Customer",
          replies: r.ReviewReply,
        })),
        total,
        averageRating,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
