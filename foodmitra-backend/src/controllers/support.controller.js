import prisma from "../config/prisma.js";
import { notifyAdmins } from "../utils/notify.js";

// ==========================================
// CUSTOMER: POST /api/support/tickets
// ==========================================
export const createCustomerSupportTicket = async (req, res) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ success: false, message: "subject and message are required" });
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        subject,
        message,
        raisedBy: `customer:${req.customer.email}`,
      },
    });

    await notifyAdmins({
      title: "New support ticket",
      message: `${req.customer.name} (customer) raised: "${subject}"`,
      type: "SUPPORT_TICKET",
    });

    return res.status(201).json({ success: true, data: ticket });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// VENDOR: POST /api/support/vendor-tickets
// ==========================================
export const createVendorSupportTicket = async (req, res) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ success: false, message: "subject and message are required" });
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        subject,
        message,
        raisedBy: `vendor:${req.vendor.email}`,
      },
    });

    await notifyAdmins({
      title: "New support ticket",
      message: `${req.vendor.businessName || req.vendor.email} (vendor) raised: "${subject}"`,
      type: "SUPPORT_TICKET",
    });

    return res.status(201).json({ success: true, data: ticket });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ==========================================
// Shared: GET /api/support/tickets/mine
// Lets the customer or vendor app show the status of tickets they raised,
// since raisedBy is a plain string (not a DB relation) on this model.
// ==========================================
export const listMyTickets = async (req, res) => {
  try {
    const identity = req.customer
      ? `customer:${req.customer.email}`
      : `vendor:${req.vendor.email}`;

    const tickets = await prisma.supportTicket.findMany({
      where: { raisedBy: identity },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ success: true, data: tickets });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
