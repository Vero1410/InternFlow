const { createHmac, randomBytes, timingSafeEqual } = require("node:crypto");
const { getJwtSecret } = require("./auth");

const TOKEN_TTL_SECONDS = 30 * 60;

function signToken(timestamp, nonce) {
  return createHmac("sha256", getJwtSecret())
    .update(`internflow-csrf-v1|${timestamp}|${nonce}`)
    .digest("base64url");
}

function createCsrfToken(now = Math.floor(Date.now() / 1000)) {
  const nonce = randomBytes(32).toString("base64url");
  return `${now}.${nonce}.${signToken(now, nonce)}`;
}

function isValidCsrfToken(token, now = Math.floor(Date.now() / 1000)) {
  if (typeof token !== "string" || token.length > 256) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || !/^\d+$/.test(parts[0]) ||
      !/^[A-Za-z0-9_-]{43}$/.test(parts[1]) ||
      !/^[A-Za-z0-9_-]{43}$/.test(parts[2])) {
    return false;
  }

  const timestamp = Number(parts[0]);
  if (!Number.isSafeInteger(timestamp) ||
      timestamp > now + 60 ||
      now - timestamp > TOKEN_TTL_SECONDS) {
    return false;
  }

  const expected = Buffer.from(signToken(timestamp, parts[1]));
  const actual = Buffer.from(parts[2]);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

module.exports = { createCsrfToken, isValidCsrfToken };
