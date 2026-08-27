import prisma from "../config/prisma.js";
import { notifyVendor } from "../utils/notify.js";

// GET /api/admin/vendors?status=&search=
export const listVendors = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;

    const where = {
      ...(status && { status }),
      ...(search && {
        OR: [
          { businessName: { contains: search, mode: "insensitive" } },
          { fullName: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      prisma.vendor.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.vendor.count({ where }),
    ]);

    return res.json({
      success: true,
      data: {
        items: items.map((v) => ({
          id: v.id,
          businessName: v.businessName,
          fullName: v.fullName,
          city: v.city,
          status: v.status,
          submittedAt: v.createdAt,
        })),
        total,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/admin/vendors/:id — full KYC detail
export const getVendorDetail = async (req, res) => {
  try {
    const vendor = await prisma.vendor.findUnique({
      where: { id: req.params.id },
      include: { VendorDocument: true },
    });
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor not found" });
    }

    // Phase 9 — documents are now returned as a list (not a type-keyed
    // object) so the UI can show each document's own review status and
    // act on it individually via its id.
    const documents = vendor.VendorDocument.map((doc) => ({
      id: doc.id,
      type: doc.type,
      fileName: doc.fileName,
      url: doc.url,
      status: doc.status,
      reviewNotes: doc.reviewNotes,
      reviewedAt: doc.reviewedAt,
      uploadedAt: doc.uploadedAt,
    }));
    const allDocumentsApproved =
      documents.length > 0 && documents.every((d) => d.status === "APPROVED");

    return res.json({
      success: true,
      data: {
        id: vendor.id,
        fullName: vendor.fullName,
        mobileNumber: vendor.mobileNumber,
        email: vendor.email,
        address: vendor.address,
        city: vendor.city,
        state: vendor.state,
        pincode: vendor.pincode,
        businessName: vendor.businessName,
        businessType: vendor.businessType,
        gstNumber: vendor.gstNumber,
        fssaiNumber: vendor.fssaiNumber,
        submittedAt: vendor.createdAt,
        status: vendor.status,
        documents,
        allDocumentsApproved,
        accountHolderName: vendor.accountHolderName,
        bankName: vendor.bankName,
        accountNumber: vendor.accountNumber,
        ifscCode: vendor.ifscCode,
        upiId: vendor.upiId,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/vendors/:vendorId/documents/:docId/review
// body: { status, notes? }
// Phase 9 — approve/reject ONE document at a time, with its own notes,
// instead of the vendor's whole application only ever getting one
// all-or-nothing decision.
export const reviewVendorDocument = async (req, res) => {
  try {
    const { vendorId, docId } = req.params;
    const { status, notes } = req.body;

    if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "status must be APPROVED, REJECTED, or PENDING",
      });
    }

    const doc = await prisma.vendorDocument.findUnique({ where: { id: docId } });
    if (!doc || doc.vendorId !== vendorId) {
      return res.status(404).json({ success: false, message: "Document not found for this vendor" });
    }

    const updated = await prisma.vendorDocument.update({
      where: { id: docId },
      data: {
        status,
        reviewNotes: notes || null,
        reviewedBy: req.admin.id,
        reviewedAt: new Date(),
      },
    });

    if (status === "REJECTED") {
      await notifyVendor(vendorId, {
        title: `Document needs attention: ${doc.type}`,
        message: notes
          ? `Your ${doc.type} document was rejected: ${notes}. Please re-upload a corrected copy.`
          : `Your ${doc.type} document was rejected. Please re-upload a corrected copy.`,
        type: "DOCUMENT_REJECTED",
      });
    }

    return res.json({ success: true, data: updated });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/vendors/:id/status — approve or reject
export const updateVendorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ success: false, message: "status must be APPROVED or REJECTED" });
    }

    // Phase 9 — the checklist is now a real gate, not just informational:
    // an application can't be given final approval until every uploaded
    // document has itself been individually reviewed and approved. This is
    // the actual behavior change from "one blanket status flip".
    if (status === "APPROVED") {
      const documents = await prisma.vendorDocument.findMany({ where: { vendorId: id } });
      const pendingOrRejected = documents.filter((d) => d.status !== "APPROVED");
      if (documents.length === 0 || pendingOrRejected.length > 0) {
        return res.status(400).json({
          success: false,
          message:
            documents.length === 0
              ? "This vendor has no uploaded documents to review yet."
              : `${pendingOrRejected.length} document(s) still need to be individually approved before the vendor can be approved.`,
        });
      }
    }

    const vendor = await prisma.vendor.update({
      where: { id },
      data: {
        status,
        ...(status === "REJECTED" && { rejectionReason: remarks || "Not specified" }),
      },
    });

    if (status === "APPROVED") {
      await prisma.restaurant.updateMany({ where: { vendorId: id }, data: { status: "OPEN" } });
    }

    await notifyVendor(vendor.id, {
      title: status === "APPROVED" ? "Application approved 🎉" : "Application rejected",
      message:
        status === "APPROVED"
          ? "Your vendor account has been approved. Your restaurant is now live."
          : `Your vendor application was rejected. Reason: ${remarks || "Not specified"}`,
      type: status === "APPROVED" ? "VENDOR_APPROVED" : "VENDOR_REJECTED",
    });

    return res.json({ success: true, data: { id: vendor.id, status: vendor.status } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// PATCH /api/admin/vendors/:id/suspend
export const suspendVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const vendor = await prisma.vendor.update({
      where: { id },
      data: { status: "SUSPENDED", rejectionReason: reason || null },
    });

    await notifyVendor(vendor.id, {
      title: "Account suspended",
      message: `Your vendor account has been suspended. Reason: ${reason || "Not specified"}`,
      type: "VENDOR_SUSPENDED",
    });

    return res.json({ success: true, data: { id: vendor.id, status: vendor.status } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
