/**
 * 404 handler: JSON for API clients, an EJS page for normal visitors.
 */
function notFound(req, res) {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
  }

  return res.status(404).render('404', { pageTitle: 'Page not found' });
}

/**
 * Central error handler. Mongoose validation and cast errors are client
 * mistakes (400); everything else is treated as a server error (500).
 */
function errorHandler(error, req, res, next) {
  const status =
    error.name === 'ValidationError' || error.name === 'CastError'
      ? 400
      : error.status || 500;

  const messages = error.errors
    ? Object.values(error.errors).map((item) => item.message)
    : [error.message];

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({
      message: status === 400 ? 'Validation failed' : 'Server error',
      errors: messages,
    });
  }

  console.error(error);
  return res.status(status).render('error', {
    pageTitle: 'Something went wrong',
    status,
    messages,
  });
}

module.exports = { notFound, errorHandler };
