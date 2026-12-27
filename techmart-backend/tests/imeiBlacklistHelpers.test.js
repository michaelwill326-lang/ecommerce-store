const test = require("node:test");
const assert = require("node:assert/strict");

const {
  getBlacklistStatus
} = require("../utils/imeiBlacklistHelpers");

test("recognises explicit clean provider responses", () => {
  for (const value of ["clean", "CLEAN", "clear", "false", "no"]) {
    assert.equal(getBlacklistStatus(value), "pass", String(value));
  }
});

test("recognises explicit negative blacklist statements", () => {
  for (const value of [
    "not blacklisted",
    "no longer blacklisted",
    "not blocked",
    "not stolen",
    "no blacklist detected",
    "no block found"
  ]) {
    assert.equal(getBlacklistStatus(value), "pass", value);
  }
});

test("recognises explicit blacklist or blocked responses", () => {
  for (const value of [
    "blacklisted",
    "blacklist",
    "blocked",
    "stolen",
    "reported",
    "true",
    "yes",
    "device is blacklisted"
  ]) {
    assert.equal(getBlacklistStatus(value), "fail", value);
  }
});

test("does not mistake negated or ambiguous phrases for a definitive result", () => {
  for (const value of [
    "not clean",
    "not reported",
    "possibly blacklisted",
    "status pending",
    "unknown",
    "clean but reported"
  ]) {
    assert.equal(getBlacklistStatus(value), "unknown", value);
  }
});

test("supports boolean provider responses", () => {
  assert.equal(getBlacklistStatus(false), "pass");
  assert.equal(getBlacklistStatus(true), "fail");
});

test("keeps missing and empty provider responses unverified", () => {
  for (const value of [null, undefined, "", "   ", 0, "N/A"]) {
    assert.equal(getBlacklistStatus(value), "unknown", String(value));
  }
});
