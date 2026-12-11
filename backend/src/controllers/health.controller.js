const { checkDatabaseConnection } = require("../config/database");
const AppError = require("../middleware/app-error");

async function getHealth(req, res, next) {
  try {
    await checkDatabaseConnection();
    return res.status(200).json({
      success: true,
      message: "Service is healthy",
      data: {
        server: "available",
        database: "connected"
      }
    });
  } catch (error) {
    return next(new AppError(
      "Database is unavailable",
      503,
      "DATABASE_UNAVAILABLE",
      undefined,
      {
        server: "available",
        database: "unavailable"
      },
      error
    ));
  }
}

module.exports = { getHealth };
