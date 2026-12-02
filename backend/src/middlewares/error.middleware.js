import { ApiError } from "../utils/ApiError.js";

// Centralized error handler — every controller just throws (ApiError or
// otherwise) and this turns it into one consistent JSON shape.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal server error";
    error = new ApiError(statusCode, message, error.errors || [], err.stack);
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors,
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  };

  return res.status(error.statusCode).json(response);
}

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found — ${req.originalUrl}`));
}
