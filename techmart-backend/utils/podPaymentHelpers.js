function getPodOutstandingBalance(order) {
  const explicitBalance = order?.podOutstandingBalance;

  const balance =
    explicitBalance != null && Number.isFinite(Number(explicitBalance))
      ? Number(explicitBalance)
      : Math.max(
          0,
          Number(order?.amount || 0) - Number(order?.depositPaid || 0)
        );

  return Number.isFinite(balance) ? Math.max(0, balance) : NaN;
}

function validatePodPayment(paymentData, expectedAmountNaira, expectedEmail) {
  const expectedAmountKobo = Math.round(Number(expectedAmountNaira) * 100);

  const customerEmail = String(paymentData?.customer?.email || "")
    .trim()
    .toLowerCase();

  const normalizedExpectedEmail = String(expectedEmail || "")
    .trim()
    .toLowerCase();

  if (
    paymentData?.currency !== "NGN" ||
    !Number.isSafeInteger(expectedAmountKobo) ||
    expectedAmountKobo <= 0 ||
    Number(paymentData?.amount) !== expectedAmountKobo
  ) {
    return "Payment amount or currency mismatch.";
  }

  if (!customerEmail || customerEmail !== normalizedExpectedEmail) {
    return "Paystack customer email does not match the checkout email.";
  }

  return null;
}

function getPodCashbackEligibleAmount(order, collectedProductBalance) {
  return Math.min(
    Math.max(0, Number(order?.cashbackEligibleAmount) || 0),
    Math.max(0, Number(collectedProductBalance) || 0)
  );
}

function buildPodDeliveryAccounting(paymentData, deliveryFee) {
  const collectedAt = paymentData?.paid_at
    ? new Date(paymentData.paid_at)
    : new Date();

  return {
    feeCharged: deliveryFee,
    amountCollected: deliveryFee,
    collectionStatus: "collected",
    collections: [{
      channel: "paystack",
      amount: deliveryFee,
      reference: paymentData.reference,
      status: "confirmed",
      collectedAt
    }]
  };
}

module.exports = {
  getPodOutstandingBalance,
  validatePodPayment,
  getPodCashbackEligibleAmount,
  buildPodDeliveryAccounting
};
