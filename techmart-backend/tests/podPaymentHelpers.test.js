const test = require("node:test");
const assert = require("node:assert/strict");

const {
  getPodOutstandingBalance,
  validatePodPayment,
  getPodCashbackEligibleAmount,
  buildPodDeliveryAccounting
} = require("../utils/podPaymentHelpers");

const payment = (overrides = {}) => ({
  currency: "NGN",
  amount: 500000,
  customer: { email: "buyer@example.com" },
  reference: "POD-TEST-123",
  paid_at: "2026-12-25T10:00:00.000Z",
  ...overrides
});

test("uses the stored POD outstanding balance", () => {
  assert.equal(
    getPodOutstandingBalance({
      amount: 8000,
      depositPaid: 3500,
      podOutstandingBalance: 5000
    }),
    5000
  );
});

test("supports legacy POD orders without the new balance field", () => {
  assert.equal(
    getPodOutstandingBalance({ amount: 8000, depositPaid: 3500 }),
    4500
  );
});

test("rejects invalid outstanding balances", () => {
  assert.ok(Number.isNaN(getPodOutstandingBalance({ amount: "invalid" })));
});

test("accepts an exact NGN payment and matching buyer email", () => {
  assert.equal(
    validatePodPayment(payment(), 5000, "BUYER@example.com"),
    null
  );
});

test("rejects an incorrect payment amount", () => {
  assert.match(
    validatePodPayment(payment({ amount: 499999 }), 5000, "buyer@example.com"),
    /amount or currency/
  );
});

test("rejects a non-NGN payment", () => {
  assert.match(
    validatePodPayment(payment({ currency: "USD" }), 5000, "buyer@example.com"),
    /amount or currency/
  );
});

test("rejects a mismatched customer email", () => {
  assert.match(
    validatePodPayment(
      payment({ customer: { email: "someone-else@example.com" } }),
      5000,
      "buyer@example.com"
    ),
    /email/
  );
});

test("rejects zero or unsafe expected payment amounts", () => {
  assert.ok(validatePodPayment(payment(), 0, "buyer@example.com"));
  assert.ok(
    validatePodPayment(payment(), Number.MAX_SAFE_INTEGER, "buyer@example.com")
  );
});

test("caps cashback eligibility at the collected product balance", () => {
  assert.equal(
    getPodCashbackEligibleAmount(
      { cashbackEligibleAmount: 8000 },
      5000
    ),
    5000
  );
});

test("does not allow negative cashback eligibility", () => {
  assert.equal(
    getPodCashbackEligibleAmount(
      { cashbackEligibleAmount: -100 },
      5000
    ),
    0
  );
});

test("records the delivery deposit separately from product payment", () => {
  const accounting = buildPodDeliveryAccounting(payment(), 3500);

  assert.equal(accounting.feeCharged, 3500);
  assert.equal(accounting.amountCollected, 3500);
  assert.equal(accounting.collectionStatus, "collected");
  assert.equal(accounting.collections.length, 1);
  assert.equal(accounting.collections[0].channel, "paystack");
  assert.equal(accounting.collections[0].amount, 3500);
  assert.equal(accounting.collections[0].reference, "POD-TEST-123");
  assert.equal(accounting.collections[0].status, "confirmed");
});
