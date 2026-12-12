require("dotenv").config();

const app = require("./app");
const { pool } = require("./config/database");
const { getJwtSecret, getCookieOptions } = require("./config/auth");

const port = Number.parseInt(process.env.PORT || "3000", 10);
getJwtSecret();
getCookieOptions();
const server = app.listen(port, () => {
  console.log(`InternFlow API listening on port ${port}`);
});

function shutdown(signal) {
  console.log(`${signal} received; closing server`);
  server.close(async (error) => {
    if (error) {
      console.error("Error closing HTTP server:", error);
      process.exitCode = 1;
    }

    try {
      await pool.end();
    } catch (poolError) {
      console.error("Error closing PostgreSQL pool:", poolError);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
