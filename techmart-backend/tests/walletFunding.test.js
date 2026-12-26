const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isDefinitivePaystackInitFailure,
  buildPendingFundingResponse
} = require("../utils/walletFundingHelpers");

test("explicit Paystack rejection is definitive", () => {
  assert.equal(
    isDefinitivePaystackInitFailure(new Error("Rejected"), true),
    true
  );
});

test("Paystack 4xx response is definitive", () => {
  assert.equal(
    isDefinitivePaystackInitFailure({ response: { status: 400 } }),
    true
  );
});

test("Paystack 5xx response remains ambiguous", () => {
  assert.equal(
    isDefinitivePaystackInitFailure({ response: { status: 500 } }),
    false
  );
});

test("network timeout remains ambiguous", () => {
  assert.equal(
    isDefinitivePaystackInitFailure(new Error("timeout")),
    false
  );
});

test("missing payment link after initialization remains ambiguous", () => {
  assert.equal(
    isDefinitivePaystackInitFailure(new Error("Missing authorization URL")),
    false
  );
});

test("pending response includes reference and do-not-retry instruction", () => {
  assert.deepEqual(buildPendingFundingResponse("WAL-test-123"), {
    success: false,
    status: "pending",
    reference: "WAL-test-123",
    message: "Payment initialization is being checked. Do not retry this funding attempt yet."
  });
});
