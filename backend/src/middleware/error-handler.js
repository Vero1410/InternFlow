const AppError = require("./app-error");

function notFoundHandler(req, res, next) {
  next(new AppError("Route not found", 404, "NOT_FOUND"));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const isAppError = error instanceof AppError;
  const isMalformedJson = error.type === "entity.parse.failed";
  const candidateStatus = error.statusCode || error.status;
  const statusCode = Number.isInteger(candidateStatus) && candidateStatus >= 400 && candidateStatus <= 599
    ? candidateStatus
    : 500;
  let message = "Internal server error";
  let code = "INTERNAL_SERVER_ERROR";

  if (isAppError) {
    message = error.message;
    code = error.code;
  } else if (isMalformedJson) {
    message = "Malformed JSON request body";
    code = "INVALID_JSON";
  } else if (statusCode < 500) {
    message = "Request could not be processed";
    code = "REQUEST_ERROR";
  }

  const response = {
    success: false,
    message,
    code
  };

  if (error.details) {
    response.errors = error.details;
  }
  if (error.data) {
    response.data = error.data;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json(response);
}

module.exports = { notFoundHandler, errorHandler };
