const cors = require("cors");
const express = require("express");
const healthRoutes = require("./routes/health.routes");
const internshipRoutes = require("./routes/internship.routes");
const authRoutes = require("./routes/auth.routes");
const applicationRoutes = require("./routes/application.routes");
const recruiterRoutes = require("./routes/recruiter.routes");
const adminRoutes = require("./routes/admin.routes");
const allowedOrigins = require("./config/cors");
const { errorHandler, notFoundHandler } = require("./middleware/error-handler");

const app = express();

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/recruiter", recruiterRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/internships", internshipRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
