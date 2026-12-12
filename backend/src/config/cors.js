const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : ["http://localhost:5500", "http://127.0.0.1:5500"];

if (allowedOrigins.length === 0 || allowedOrigins.some((origin) => !origin || origin === "*")) {
  throw new Error("CORS_ORIGIN must contain explicit origins when credentialed requests are enabled.");
}
if (process.env.NODE_ENV === "production" && !process.env.CORS_ORIGIN) {
  throw new Error("CORS_ORIGIN must be configured for production.");
}

module.exports = allowedOrigins;
