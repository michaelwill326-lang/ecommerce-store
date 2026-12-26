const crypto = require("crypto");

const isValidIdempotencyKey = key =>
  typeof key === "string" &&
  /^[A-Za-z0-9._:-]{16,128}$/.test(key);

const canonicalize = value => {
  if (Array.isArray(value)) return value.map(canonicalize);

  if (value && typeof value === "object") {
    return Object.keys(value).sort().reduce((result, key) => {
      if (value[key] !== undefined) {
        result[key] = canonicalize(value[key]);
      }
      return result;
    }, {});
  }

  return value;
};

const buildCheckoutRequestHash = ({
  items,
  deliveryAddress,
  phone,
  couponCode,
  paymentMode,
  installmentCount,
  walletDebit
}) => {
  const checkoutRequest = canonicalize({
    items: items.map(item => ({
      productId: String(item.productId || item._id || ""),
      quantity: Number(item.quantity ?? 1),
      selectedVariant: item.selectedVariant || null
    })),
    deliveryAddress: deliveryAddress.trim(),
    phone: phone.trim(),
    couponCode: couponCode
      ? String(couponCode).trim().toUpperCase()
      : "",
    paymentMode,
    installments: paymentMode === "bnpl" ? installmentCount : null,
    ...(paymentMode === "paystack"
      ? { walletDebit: Number(walletDebit || 0) }
      : {})
  });

  return crypto
    .createHash("sha256")
    .update(JSON.stringify(checkoutRequest))
    .digest("hex");
};

module.exports = {
  isValidIdempotencyKey,
  buildCheckoutRequestHash
};
