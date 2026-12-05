export const notFoundMiddleware = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorMiddleware = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';
  const isServerError = statusCode >= 500;

  // Server errors were previously never logged; keep the details server-side.
  if (isServerError) {
    console.error(`${req.method} ${req.originalUrl} failed: ${error.stack || error.message}`);
  }

  // In production, don't expose internal details (e.g. raw MySQL messages)
  // for 5xx errors. Client (4xx) errors keep their messages and field errors.
  const hideDetails = isProduction && isServerError;

  res.status(statusCode).json({
    success: false,
    message: hideDetails ? 'Internal server error' : error.message || 'Internal server error',
    errors: hideDetails ? [] : error.errors || [],
    ...(!isProduction && { stack: error.stack }),
  });
};
