const AppError = require("./app-error");
const { isValidCsrfToken } = require("../config/csrf");
const allowedOrigins = require("../config/cors");

function requireCsrf(req, res, next) {
  const origin = req.get("origin");
  const token = req.get("x-csrf-token");
  if (!origin || !allowedOrigins.includes(origin) || !isValidCsrfToken(token)) {
    return next(new AppError("Request could not be verified", 403, "CSRF_VALIDATION_FAILED"));
  }
  return next();
}

module.exports = requireCsrf;
