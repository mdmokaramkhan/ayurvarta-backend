function notFound(req, res, next) {
  res.status(404).json({ error: 'Not Found' });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.name || 'InternalServerError', message: err.message || 'Unexpected error' });
}

module.exports = { notFound, errorHandler };

