const test = require("node:test");
const assert = require("node:assert/strict");

const {
  isValidIdempotencyKey,
  buildCheckoutRequestHash
} = require("../utils/checkoutIdempotency");

const baseRequest = {
  items: [{
    productId: "product-123",
    quantity: 2,
    selectedVariant: {
      color: "Black",
      storage: "128GB"
    }
  }],
  deliveryAddress: "  Lagos, Nigeria  ",
  phone: "  08012345678  ",
  couponCode: "save10",
  paymentMode: "escrow",
  installmentCount: 2
};

test("validates checkout idempotency keys", () => {
  assert.equal(isValidIdempotencyKey("1234567890123456"), true);
  assert.equal(isValidIdempotencyKey("key.with:valid_chars-123"), true);
  assert.equal(isValidIdempotencyKey("short"), false);
  assert.equal(isValidIdempotencyKey("invalid key with spaces"), false);
  assert.equal(isValidIdempotencyKey("x".repeat(129)), false);
  assert.equal(isValidIdempotencyKey(null), false);
});

test("identical checkout requests produce the same hash", () => {
  assert.equal(
    buildCheckoutRequestHash(baseRequest),
    buildCheckoutRequestHash({ ...baseRequest })
  );
});

test("nested object key order does not change the hash", () => {
  const reordered = {
    ...baseRequest,
    items: [{
      ...baseRequest.items[0],
      selectedVariant: {
        storage: "128GB",
        color: "Black"
      }
    }]
  };

  assert.equal(
    buildCheckoutRequestHash(baseRequest),
    buildCheckoutRequestHash(reordered)
  );
});

test("address, phone, quantity, variant, coupon and payment mode changes alter the hash", () => {
  const changes = [
    { deliveryAddress: "Abuja, Nigeria" },
    { phone: "08099999999" },
    { items: [{ ...baseRequest.items[0], quantity: 3 }] },
    {
      items: [{
        ...baseRequest.items[0],
        selectedVariant: { color: "Blue", storage: "128GB" }
      }]
    },
    { couponCode: "OTHER10" },
    { paymentMode: "bnpl" }
  ];

  for (const change of changes) {
    assert.notEqual(
      buildCheckoutRequestHash(baseRequest),
      buildCheckoutRequestHash({ ...baseRequest, ...change })
    );
  }
});

test("BNPL installment count changes the hash", () => {
  const bnplRequest = { ...baseRequest, paymentMode: "bnpl" };

  assert.notEqual(
    buildCheckoutRequestHash({ ...bnplRequest, installmentCount: 2 }),
    buildCheckoutRequestHash({ ...bnplRequest, installmentCount: 3 })
  );
});

test("escrow hash ignores installment count", () => {
  assert.equal(
    buildCheckoutRequestHash({ ...baseRequest, installmentCount: 2 }),
    buildCheckoutRequestHash({ ...baseRequest, installmentCount: 3 })
  );
});

test("Paystack wallet debit is included in the checkout hash", () => {
  const paystackRequest = {
    ...baseRequest,
    paymentMode: "paystack",
    walletDebit: 500
  };

  assert.equal(
    buildCheckoutRequestHash(paystackRequest),
    buildCheckoutRequestHash({ ...paystackRequest })
  );

  assert.notEqual(
    buildCheckoutRequestHash(paystackRequest),
    buildCheckoutRequestHash({ ...paystackRequest, walletDebit: 700 })
  );

  assert.notEqual(
    buildCheckoutRequestHash(paystackRequest),
    buildCheckoutRequestHash({ ...paystackRequest, walletDebit: 0 })
  );
});

test("BNPL and escrow hashes ignore wallet debit", () => {
  for (const paymentMode of ["bnpl", "escrow"]) {
    const request = { ...baseRequest, paymentMode, walletDebit: 500 };

    assert.equal(
      buildCheckoutRequestHash(request),
      buildCheckoutRequestHash({ ...request, walletDebit: 900 })
    );
  }
});

test("missing quantity and variant use the expected defaults", () => {
  const first = {
    ...baseRequest,
    items: [{ productId: "product-123" }]
  };

  const second = {
    ...baseRequest,
    items: [{
      productId: "product-123",
      quantity: 1,
      selectedVariant: null
    }]
  };

  assert.equal(
    buildCheckoutRequestHash(first),
    buildCheckoutRequestHash(second)
  );
});
