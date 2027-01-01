const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const http = require("node:http");
const createRouter = require("../routes/orderCancellation");

async function setup(options = {}) {
  const {
    paymentStatus = "success",
    paymentAmount = 120000,
    paymentReference = "pay-ref-1",
    paymentEmail = "buyer@example.com",
    paymentCurrency = "NGN",
    disputeExists = false,
    buyerEmail = "buyer@example.com",
    productExists = true,
    verificationError = false,
    paymentMethod = "Paystack",
    orderAmount = 1200,
    walletDebit = 300,
    orderStatus = "Pending",
    items = [{ productId: "product-1", quantity: 2 }],
    bnplPayments = [
      { status: "paid", amount: 400 },
      { status: "pending", amount: 600 }
    ],
    onVerification = null
  } = options;

  const order = {
    _id: "order-1",
    email: buyerEmail,
    status: orderStatus,
    paymentMethod,
    amount: orderAmount,
    walletDebit,
    reference: "pay-ref-1",
    trackingNumber: "TM-1001",
    items,
    escrowStatus: "holding",
    escrowEvents: [],
    async save() {}
  };

  const buyer = {
    walletBalance: 500,
    walletTransactions: [],
    async save() {}
  };

  const calls = { stock: [], verification: 0, sessionEnded: false };
  let orderReads = 0;

  const session = {
    async withTransaction(callback) {
      await callback();
    },
    async endSession() {
      calls.sessionEnded = true;
    }
  };

  const app = express();
  app.use(express.json());
  app.use(createRouter({
    express,
    auth(req, res, next) {
      req.user = { email: "buyer@example.com" };
      next();
    },
    mongoose: {
      async startSession() {
        return session;
      }
    },
    Order: {
      findById() {
        orderReads += 1;
        if (orderReads === 1) return Promise.resolve(order);
        return { async session() { return order; } };
      }
    },
    User: {
      findOne() {
        return { async session() { return buyer; } };
      }
    },
    Dispute: {
      findOne() {
        return {
          async session() {
            return disputeExists ? { _id: "dispute-1" } : null;
          }
        };
      }
    },
    Return: {
      findOne() {
        return { async session() { return null; } };
      }
    },
    BNPLPlan: {
      findOne() {
        return {
          async session() {
            return {
              payments: bnplPayments,
              status: "active",
              async save() {}
            };
          }
        };
      }
    },
    Product: {
      async findOneAndUpdate(filter, update) {
        calls.stock.push({ filter, update });
        return productExists ? { _id: "product-1" } : null;
      }
    },
    axios: {
      async get() {
        calls.verification += 1;
        if (onVerification) onVerification(order);
        if (verificationError) throw new Error("Paystack unavailable");
        return {
          data: {
            status: true,
            data: {
              reference: paymentReference,
              status: paymentStatus,
              amount: paymentAmount,
              currency: paymentCurrency,
              customer: { email: paymentEmail }
            }
          }
        };
      }
    },
    paystackSecretKey: "test-secret"
  }));

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));

  return {
    order,
    buyer,
    calls,
    async post() {
      return fetch(`http://127.0.0.1:${server.address().port}/api/orders/order-1/cancel`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: "Buyer requested cancellation" })
      });
    },
    async close() {
      await new Promise((resolve, reject) =>
        server.close(error => error ? reject(error) : resolve())
      );
    }
  };
}

test("successful Paystack payment refunds external amount and wallet debit", async () => {
  const ctx = await setup();
  try {
    const response = await ctx.post();
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.refundAmount, 1500);
    assert.equal(ctx.buyer.walletBalance, 2000);
    assert.equal(ctx.order.status, "Cancelled");
    assert.equal(ctx.order.walletRefundedAmount, 1500);
    assert.equal(ctx.order.walletRefundReference, "REF-order-1");
    assert.equal(ctx.calls.stock.length, 1);
    assert.equal(ctx.calls.stock[0].update.$inc.stock, 2);
    assert.equal(ctx.order.escrowStatus, "refunded");
    assert.equal(ctx.calls.sessionEnded, true);
  } finally {
    await ctx.close();
  }
});

test("failed Paystack payment refunds wallet debit only", async () => {
  const ctx = await setup({ paymentStatus: "failed" });
  try {
    const response = await ctx.post();
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.refundAmount, 300);
    assert.equal(ctx.buyer.walletBalance, 800);
    assert.equal(ctx.order.walletRefundedAmount, 300);
    assert.equal(ctx.order.status, "Cancelled");
    assert.equal(ctx.calls.stock.length, 1);
  } finally {
    await ctx.close();
  }
});

test("processing Paystack payment is not cancelled or refunded", async () => {
  const ctx = await setup({ paymentStatus: "pending" });
  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.stock.length, 0);
    assert.equal(ctx.calls.sessionEnded, false);
  } finally {
    await ctx.close();
  }
});

test("Paystack verification failure leaves order and wallet unchanged", async () => {
  const ctx = await setup({ verificationError: true });
  try {
    const response = await ctx.post();

    assert.equal(response.status, 503);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});

test("mismatched Paystack amount is rejected", async () => {
  const ctx = await setup({ paymentAmount: 100 });
  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});

test("order cannot be cancelled by a different buyer", async () => {
  const ctx = await setup({ buyerEmail: "someone-else@example.com" });
  try {
    const response = await ctx.post();

    assert.equal(response.status, 403);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.verification, 0);
  } finally {
    await ctx.close();
  }
});

test("unresolved dispute blocks cancellation and refund", async () => {
  const ctx = await setup({ disputeExists: true });
  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});

test("Paystack reference mismatch is rejected", async () => {
  const ctx = await setup({ paymentReference: "different-reference" });
  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});


test("wallet-only Paid order refunds wallet debit and restores inventory", async () => {
  const ctx = await setup({
    paymentMethod: "TechMart Wallet",
    orderStatus: "Paid",
    orderAmount: 0,
    walletDebit: 1200
  });

  try {
    const response = await ctx.post();
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.refundAmount, 1200);
    assert.equal(ctx.buyer.walletBalance, 1700);
    assert.equal(ctx.order.status, "Cancelled");
    assert.equal(ctx.order.walletRefundedAmount, 1200);
    assert.equal(ctx.order.walletRefundReference, "REF-order-1");
    assert.equal(ctx.calls.verification, 0);
    assert.equal(ctx.calls.stock.length, 1);
  } finally {
    await ctx.close();
  }
});

test("wallet-only order cannot be cancelled after processing has started", async () => {
  const ctx = await setup({
    paymentMethod: "TechMart Wallet",
    orderStatus: "Processing",
    orderAmount: 0,
    walletDebit: 1200
  });

  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Processing");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.verification, 0);
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});

test("wallet-only order cannot be cancelled after shipping", async () => {
  const ctx = await setup({
    paymentMethod: "TechMart Wallet",
    orderStatus: "Shipped",
    orderAmount: 0,
    walletDebit: 1200
  });

  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Shipped");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});

test("BNPL cancellation refunds only installments already paid", async () => {
  const ctx = await setup({
    paymentMethod: "BNPL",
    orderStatus: "Paid",
    orderAmount: 0,
    walletDebit: 0
  });

  try {
    const response = await ctx.post();
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.refundAmount, 400);
    assert.equal(ctx.buyer.walletBalance, 900);
    assert.equal(ctx.order.status, "Cancelled");
    assert.equal(ctx.order.walletRefundedAmount, 400);
    assert.equal(ctx.calls.verification, 0);
    assert.equal(ctx.calls.stock.length, 1);
  } finally {
    await ctx.close();
  }
});

test("variant cancellation restores stock to the selected variant", async () => {
  const ctx = await setup({
    items: [{
      productId: "product-1",
      quantity: 3,
      selectedVariant: { _id: "variant-1" }
    }]
  });

  try {
    const response = await ctx.post();

    assert.equal(response.status, 200);
    assert.equal(ctx.calls.stock.length, 1);
    assert.deepEqual(
      ctx.calls.stock[0].filter.variants.$elemMatch,
      { _id: "variant-1" }
    );
    assert.equal(
      ctx.calls.stock[0].update.$inc["variants.$.stock"],
      3
    );
  } finally {
    await ctx.close();
  }
});


test("payment details changing after verification block cancellation", async () => {
  const ctx = await setup({
    onVerification(order) {
      order.amount = 1500;
    }
  });

  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.buyer.walletBalance, 500);
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});

test("variant without a stored database ID requires manual review", async () => {
  const ctx = await setup({
    items: [{
      productId: "product-1",
      quantity: 2,
      selectedVariant: { color: "Black", storage: "128GB" }
    }]
  });

  try {
    const response = await ctx.post();

    assert.equal(response.status, 409);
    assert.equal(ctx.order.status, "Pending");
    assert.equal(ctx.calls.stock.length, 0);
  } finally {
    await ctx.close();
  }
});
