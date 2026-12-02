// Wraps an async route/controller so rejected promises reach Express's
// error-handling middleware instead of crashing the process or needing
// a try/catch in every controller.
const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};

export { asyncHandler };
