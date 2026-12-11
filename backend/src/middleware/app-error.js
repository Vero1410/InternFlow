class AppError extends Error {
  constructor(message, statusCode, code, details, data, cause) {
    super(message, cause ? { cause } : undefined);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.data = data;
  }
}

module.exports = AppError;
