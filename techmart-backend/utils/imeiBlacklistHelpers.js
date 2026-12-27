function getBlacklistStatus(value) {
  if (value === false) return "pass";
  if (value === true) return "fail";
  if (value == null) return "unknown";

  const text = String(value)
    .trim()
    .toLowerCase()
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ");

  if (!text) return "unknown";

  const cleanPatterns = [
    /^(clean|clear|false|no)$/,
    /^(imei )?clean( imei)?$/,
    /^(not|no longer) blacklisted$/,
    /^(not|no longer) blocked$/,
    /^(not|no longer) stolen$/,
    /^no blacklist( detected| found)?$/,
    /^no block( detected| found)?$/
  ];

  if (cleanPatterns.some(pattern => pattern.test(text))) {
    return "pass";
  }

  const failedPatterns = [
    /^(true|yes|blacklisted|blacklist|blocked|stolen|reported)$/,
    /^(imei )?(blacklisted|blocked|stolen)$/,
    /^blacklist detected$/,
    /^device (is )?(blacklisted|blocked|stolen)$/
  ];

  if (failedPatterns.some(pattern => pattern.test(text))) {
    return "fail";
  }

  return "unknown";
}

module.exports = { getBlacklistStatus };
