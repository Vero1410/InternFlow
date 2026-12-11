const cors = require("cors");
const express = require("express");
const healthRoutes = require("./routes/health.routes");
const internshipRoutes = require("./routes/internship.routes");
const { errorHandler, notFoundHandler } = require("./middleware/error-handler");

const app = express();
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : "*";

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.use("/api/health", healthRoutes);
app.use("/api/internships", internshipRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
