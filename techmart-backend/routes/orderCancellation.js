module.exports = function createOrderCancellationRouter({
  express,
  auth,
  mongoose,
  Order,
  User,
  Dispute,
  Return,
  BNPLPlan,
  Product,
  axios,
  paystackSecretKey
}) {
  const router = express.Router();

// Cancel order with verified payment refunds and atomic inventory restoration.
router.post("/api/orders/:orderId/cancel", auth, async (req, res) => {
  let session;

  try {
    const initialOrder = await Order.findById(req.params.orderId);

    if (!initialOrder) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (
      String(initialOrder.email || "").toLowerCase() !==
      String(req.user.email || "").toLowerCase()
    ) {
      return res.status(403).json({ error: "Not your order" });
    }

    // Snapshot payment fields before external verification. The transaction
    // must operate on exactly the payment details that were verified.
    const verifiedOrderSnapshot = {
      paymentMethod: String(initialOrder.paymentMethod || "").toLowerCase(),
      reference: String(initialOrder.reference || ""),
      amount: Number(initialOrder.amount || 0),
      walletDebit: Number(initialOrder.walletDebit || 0)
    };

    const isBnpl =
      String(initialOrder.paymentMethod || "").toUpperCase() === "BNPL";

    // Wallet-only orders have no outstanding external payment.
    const isWalletOnly =
      String(initialOrder.paymentMethod || "").trim().toLowerCase() ===
        "techmart wallet" &&
      Number(initialOrder.amount || 0) === 0;

    // Verify every external Paystack payment before deciding its refund.
    // A pending or unreachable payment must never be treated as unpaid.
    let externalPaymentVerified = false;
    let externalPaymentFailed = false;

    if (!isBnpl && Number(initialOrder.amount || 0) > 0) {
      if (
        String(initialOrder.paymentMethod || "Paystack").toLowerCase() !==
        "paystack"
      ) {
        return res.status(409).json({
          error: "This payment method requires manual refund review."
        });
      }

      if (!paystackSecretKey) {
        return res.status(503).json({
          error: "Payment verification is temporarily unavailable. Please retry."
        });
      }

      let verification;

      try {
        verification = await axios.get(
          `https://api.paystack.co/transaction/verify/${encodeURIComponent(initialOrder.reference)}`,
          {
            headers: {
              Authorization: `Bearer ${paystackSecretKey}`
            },
            timeout: 15000
          }
        );
      } catch (verificationError) {
        console.error(
          "Cancellation Paystack verification failed:",
          verificationError.message
        );

        return res.status(503).json({
          error: "We could not confirm your payment. Your order has not been cancelled or refunded. Please retry."
        });
      }

      const payment = verification?.data?.data;
      const expectedEmail = String(initialOrder.email || "")
        .trim()
        .toLowerCase();
      const actualEmail = String(payment?.customer?.email || "")
        .trim()
        .toLowerCase();

      if (
        verification?.data?.status !== true ||
        !payment ||
        payment.reference !== initialOrder.reference ||
        payment.currency !== "NGN" ||
        Number(payment.amount) !==
          Math.round(Number(initialOrder.amount) * 100) ||
        actualEmail !== expectedEmail
      ) {
        return res.status(409).json({
          error: "Paystack payment details could not be verified. No cancellation or refund was made."
        });
      }

      if (payment.status === "success") {
        externalPaymentVerified = true;
      } else if (["failed", "abandoned"].includes(payment.status)) {
        externalPaymentFailed = true;
      } else {
        return res.status(409).json({
          error: "Your payment is still being processed. Please retry cancellation after payment verification completes."
        });
      }
    }

    session = await mongoose.startSession();

    let refundAmount = 0;
    let cancellationReference = "";

    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.orderId).session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      if (
        String(order.email || "").toLowerCase() !==
        String(req.user.email || "").toLowerCase()
      ) {
        const error = new Error("Not your order");
        error.statusCode = 403;
        throw error;
      }

      const currentIsBnpl =
        String(order.paymentMethod || "").toUpperCase() === "BNPL";

      const currentPaymentSnapshot = {
        paymentMethod: String(order.paymentMethod || "").toLowerCase(),
        reference: String(order.reference || ""),
        amount: Number(order.amount || 0),
        walletDebit: Number(order.walletDebit || 0)
      };

      if (
        currentIsBnpl !== isBnpl ||
        currentPaymentSnapshot.paymentMethod !== verifiedOrderSnapshot.paymentMethod ||
        currentPaymentSnapshot.reference !== verifiedOrderSnapshot.reference ||
        currentPaymentSnapshot.amount !== verifiedOrderSnapshot.amount ||
        currentPaymentSnapshot.walletDebit !== verifiedOrderSnapshot.walletDebit
      ) {
        const error = new Error(
          "Order payment details changed during verification. No cancellation or refund was made."
        );
        error.statusCode = 409;
        throw error;
      }

      const activeDispute = await Dispute.findOne({
        orderId: order._id,
        status: { $in: ["open", "seller_responded"] }
      }).session(session);

      if (activeDispute) {
        const error = new Error(
          "This order has an unresolved dispute and cannot be cancelled."
        );
        error.statusCode = 409;
        throw error;
      }

      const cancellableStatuses = isBnpl
        ? ["Paid", "Processing"]
        : isWalletOnly
          ? ["Paid"]
          : ["Pending", "Processing"];

      if (!cancellableStatuses.includes(order.status)) {
        const error = new Error(
          `Cannot cancel an order that is ${order.status}`
        );
        error.statusCode = 409;
        throw error;
      }

      const existingReturn = await Return.findOne({
        orderId: order._id,
        status: { $in: ["pending", "approved", "completed"] }
      }).session(session);

      if (existingReturn) {
        const error = new Error(
          "This order has a return request that must be resolved before cancellation."
        );
        error.statusCode = 409;
        throw error;
      }

      cancellationReference = isBnpl
        ? `BNPL-CANCEL-${order._id}`
        : `REF-${order._id}`;

      let bnplPlan = null;

      if (isBnpl) {
        bnplPlan = await BNPLPlan.findOne({
          orderId: order._id
        }).session(session);

        if (
          !bnplPlan ||
          ["cancelled", "return_pending"].includes(bnplPlan.status)
        ) {
          const error = new Error("This BNPL plan cannot be cancelled");
          error.statusCode = 409;
          throw error;
        }

        refundAmount = Math.round(
          bnplPlan.payments.reduce((total, payment) => {
            return payment.status === "paid"
              ? total + Number(payment.amount || 0)
              : total;
          }, 0) * 100
        ) / 100;

        bnplPlan.status = "cancelled";
        await bnplPlan.save({ session });
      } else {
        const walletDebit = Math.max(0, Number(order.walletDebit) || 0);
        const externalAmount = Math.max(0, Number(order.amount) || 0);

        if (externalAmount > 0 && !externalPaymentVerified &&
            !externalPaymentFailed) {
          const error = new Error(
            "External payment has not been verified. No refund was issued."
          );
          error.statusCode = 409;
          throw error;
        }

        refundAmount = walletDebit;

        if (externalPaymentVerified) {
          refundAmount += externalAmount;
        }

        refundAmount = Math.round(refundAmount * 100) / 100;
      }

      const buyer = await User.findOne({
        email: order.email
      }).session(session);

      if (refundAmount > 0) {
        if (!buyer) {
          const error = new Error("Buyer account not found for refund");
          error.statusCode = 404;
          throw error;
        }

        buyer.walletBalance =
          (Number(buyer.walletBalance) || 0) + refundAmount;

        buyer.walletTransactions = buyer.walletTransactions || [];

        const alreadyRefunded = buyer.walletTransactions.some(
          transaction => transaction.reference === cancellationReference
        );

        if (alreadyRefunded) {
          const error = new Error(
            "A refund record already exists for this order. Manual review is required."
          );
          error.statusCode = 409;
          throw error;
        }

        buyer.walletTransactions.push({
          type: "credit",
          amount: refundAmount,
          description:
            `Refund for cancelled order #${order.trackingNumber || order._id}`,
          reference: cancellationReference
        });

        await buyer.save({ session });
      }

      // Restore the exact stock reservations made during checkout.
      for (const item of order.items || []) {
        const productId = item.productId || item._id;
        const quantity = Number(item.quantity);

        if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
          const error = new Error(
            "Invalid order inventory data. Cancellation was stopped for manual review."
          );
          error.statusCode = 409;
          throw error;
        }

        const selectedVariant = item.selectedVariant;

        if (selectedVariant) {
          // Current checkout stores the exact database variant ID.
          // Legacy orders without it require manual review rather than
          // risking stock restoration to a different matching variant.
          if (!selectedVariant._id) {
            const error = new Error(
              "This order's selected variant has no saved variant ID. Inventory restoration requires manual review."
            );
            error.statusCode = 409;
            throw error;
          }

          const variantMatch = { _id: selectedVariant._id };

          const restored = await Product.findOneAndUpdate(
            {
              _id: productId,
              variants: {
                $elemMatch: variantMatch
              }
            },
            {
              $inc: {
                "variants.$.stock": quantity
              }
            },
            {
              new: true,
              session
            }
          );

          if (!restored) {
            const error = new Error(
              `Could not restore variant inventory for product ${productId}.`
            );
            error.statusCode = 409;
            throw error;
          }
        } else {
          const restored = await Product.findOneAndUpdate(
            { _id: productId },
            { $inc: { stock: quantity } },
            { new: true, session }
          );

          if (!restored) {
            const error = new Error(
              `Could not restore inventory for product ${productId}.`
            );
            error.statusCode = 409;
            throw error;
          }
        }
      }

      const previousOrderStatus = order.status;
      const previousEscrowStatus = order.escrowStatus;

      order.status = "Cancelled";
      order.cancelledAt = new Date();
      order.cancelReason = req.body.reason || "Cancelled by buyer";

      order.walletRefundedAmount = refundAmount;
      order.walletRefundReference = cancellationReference;
      order.walletRefundedAt = new Date();

      if (order.escrowStatus === "holding") {
        order.escrowStatus = "refunded";
      }

      order.escrowEvents = order.escrowEvents || [];

      order.escrowEvents.push({
        type: "order_cancelled",
        description: refundAmount > 0
          ? `Order cancelled; ₦${refundAmount.toLocaleString()} credited to buyer wallet.`
          : "Order cancelled; no refund amount was due.",
        previousStatus: previousOrderStatus,
        newStatus: order.status,
        amount: refundAmount,
        actor: req.user.email,
        actorRole: "buyer",
        reference: cancellationReference,
        createdAt: new Date()
      });

      if (previousEscrowStatus === "holding") {
        order.escrowEvents.push({
          type: "escrow_refunded",
          description:
            "Escrow status changed to refunded following order cancellation.",
          previousStatus: "holding",
          newStatus: "refunded",
          amount: refundAmount,
          actor: req.user.email,
          actorRole: "buyer",
          reference: cancellationReference,
          createdAt: new Date()
        });
      }

      await order.save({ session });
    });

    return res.json({
      success: true,
      refundAmount,
      message: refundAmount > 0
        ? `Order cancelled. ₦${refundAmount.toLocaleString()} refunded to your TechMart wallet.`
        : "Order cancelled successfully."
    });
  } catch (err) {
    console.error("Cancel error:", err.message);

    return res.status(err.statusCode || 500).json({
      error: err.statusCode
        ? err.message
        : "Failed to cancel order"
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

  return router;
};
