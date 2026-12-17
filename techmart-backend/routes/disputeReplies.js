const express = require("express");
const {
  isBuyerDisputeOwner,
  isSellerDisputeOwner,
  appendAuthenticatedDisputeReply
} = require("../utils/securityHelpers");

module.exports = function createDisputeReplyRouter({
  auth, sellerAuth, adminOnly, User, Seller, Dispute, Order
}) {
  const router = express.Router();

  async function submitReply(id, message, sender, senderType, actorRole, authorize) {
    if (!Order) throw new Error("Order model is unavailable");

    const session = await Dispute.db.startSession();
    let result;

    try {
      await session.withTransaction(async () => {
        const dispute = await Dispute.findById(id).session(session);

        if (!dispute) {
          const error = new Error("Dispute not found");
          error.statusCode = 404;
          throw error;
        }

        await authorize(dispute);

        const previousStatus = dispute.status;

        await appendAuthenticatedDisputeReply(
          dispute, message, sender, senderType, session
        );

        const order = await Order.findById(dispute.orderId).session(session);

        if (!order) {
          throw new Error("Order linked to dispute was not found");
        }

        const savedMessage = dispute.messages[dispute.messages.length - 1];
        const eventCreatedAt = savedMessage.createdAt
          ? new Date(savedMessage.createdAt)
          : new Date();

        order.escrowEvents = order.escrowEvents || [];
        order.escrowEvents.push({
          type: "dispute_reply",
          description: `${sender} replied to the dispute.`,
          previousStatus,
          newStatus: dispute.status,
          actor: sender,
          actorRole,
          reference: `${dispute._id}:${eventCreatedAt.getTime()}`,
          createdAt: eventCreatedAt
        });

        await order.save({ session });
        result = dispute;
      });

      return result;
    } finally {
      await session.endSession();
    }
  }

  router.post("/api/disputes/:id/reply", auth, async (req, res) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(401).json({ error: "User account not found" });

      const updated = await submitReply(
        req.params.id,
        req.body.message,
        user.name || user.email,
        "customer",
        "buyer",
        async dispute => {
          if (!isBuyerDisputeOwner(dispute, req.user.id, user.email)) {
            const error = new Error("Not your dispute");
            error.statusCode = 403;
            throw error;
          }
        }
      );

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(err.statusCode || 500).json({
        error: err.statusCode ? err.message : "Failed to reply to dispute"
      });
    }
  });

  router.post("/api/seller/disputes/:id/reply", sellerAuth, async (req, res) => {
    try {
      const seller = await Seller.findById(req.seller.id);
      if (!seller) return res.status(401).json({ error: "Seller account not found" });

      const sender = seller.storeName || seller.name || "Seller";

      const updated = await submitReply(
        req.params.id,
        req.body.message,
        sender,
        "seller",
        "seller",
        async dispute => {
          if (!isSellerDisputeOwner(dispute, seller._id)) {
            const error = new Error("This dispute does not belong to your store");
            error.statusCode = 403;
            throw error;
          }
        }
      );

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(err.statusCode || 500).json({
        error: err.statusCode ? err.message : "Failed to reply to dispute"
      });
    }
  });

  router.post("/api/admin/disputes/:id/reply", adminOnly, async (req, res) => {
    try {
      const admin = await User.findById(req.user.id);
      if (!admin) return res.status(401).json({ error: "Admin account not found" });

      const sender = admin.name || admin.email || "TechMart Admin";

      const updated = await submitReply(
        req.params.id,
        req.body.message,
        sender,
        "admin",
        "admin",
        async () => {}
      );

      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(err.statusCode || 500).json({
        error: err.statusCode ? err.message : "Failed to reply to dispute"
      });
    }
  });

  return router;
};
