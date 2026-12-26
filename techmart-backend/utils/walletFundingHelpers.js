function isDefinitivePaystackInitFailure(error, definitiveFailure = false) {
  return Boolean(
    definitiveFailure ||
    (
      error?.response &&
      error.response.status >= 400 &&
      error.response.status < 500
    )
  );
}

function buildPendingFundingResponse(reference) {
  return {
    success: false,
    status: "pending",
    reference,
    message: "Payment initialization is being checked. Do not retry this funding attempt yet."
  };
}

module.exports = {
  isDefinitivePaystackInitFailure,
  buildPendingFundingResponse
};
