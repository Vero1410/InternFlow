const SESSION_COOKIE = "internflow_session";
const TOKEN_TTL_SECONDS = 8 * 60 * 60;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 bytes.");
  }
  return secret;
}

function getCookieOptions() {
  const sameSite = (process.env.COOKIE_SAME_SITE || "lax").toLowerCase();
  if (!["lax", "strict", "none"].includes(sameSite)) {
    throw new Error("COOKIE_SAME_SITE must be Lax, Strict, or None.");
  }

  const secure = process.env.NODE_ENV === "production" || sameSite === "none";
  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
    maxAge: TOKEN_TTL_SECONDS * 1000
  };
}

module.exports = {
  SESSION_COOKIE,
  TOKEN_TTL_SECONDS,
  getJwtSecret,
  getCookieOptions
};
