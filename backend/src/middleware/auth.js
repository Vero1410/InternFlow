const jwt = require("jsonwebtoken");
const AppError = require("./app-error");
const { SESSION_COOKIE, getJwtSecret } = require("../config/auth");
const users = require("../repositories/user.repository");

function getCookie(req, name) {
  const cookies = (req.headers.cookie || "").split(";");
  for (const cookie of cookies) {
    const separator = cookie.indexOf("=");
    if (separator < 0 || cookie.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(cookie.slice(separator + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

async function authenticate(req, res, next) {
  const token = getCookie(req, SESSION_COOKIE);
  if (!token) {
    return next(new AppError("Authentication required", 401, "UNAUTHENTICATED"));
  }

  const secret = getJwtSecret();
  let claims;
  try {
    claims = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer: "internflow-api",
      audience: "internflow-client"
    });
  } catch (error) {
    return next(new AppError("Authentication required", 401, "UNAUTHENTICATED"));
  }

  if (!claims || typeof claims !== "object" || !/^[1-9]\d*$/.test(claims.sub || "")) {
    return next(new AppError("Authentication required", 401, "UNAUTHENTICATED"));
  }

  const user = await users.findPublicById(claims.sub);
  if (!user) {
    return next(new AppError("Authentication required", 401, "UNAUTHENTICATED"));
  }

  req.user = user;
  return next();
}

function authorize(...roles) {
  return function roleAuthorizationMiddleware(req, res, next) {
    if (!req.user) {
      return next(new AppError("Authentication required", 401, "UNAUTHENTICATED"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to perform this action", 403, "FORBIDDEN"));
    }
    return next();
  };
}

module.exports = { authenticate, authorize };
