const AppError = require("./app-error");

const REQUEST_PARTS = ["params", "query", "body"];

function validateRequest(schemas) {
  return function requestValidationMiddleware(req, res, next) {
    const validated = {};
    const errors = [];

    REQUEST_PARTS.forEach((part) => {
      const schema = schemas[part];
      if (!schema) {
        return;
      }

      const result = schema.safeParse(req[part]);
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          errors.push({
            field: [part].concat(issue.path).join("."),
            message: issue.message,
            code: issue.code
          });
        });
        return;
      }

      validated[part] = result.data;
    });

    if (errors.length > 0) {
      return next(new AppError("Validation failed", 400, "VALIDATION_ERROR", errors));
    }

    req.validated = validated;
    next();
  };
}

module.exports = validateRequest;
