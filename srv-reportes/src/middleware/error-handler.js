function errorHandler(error, req, res, next) {
  console.error('[' + req.method + ' ' + req.originalUrl + ']', error);
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  res.status(status).json({
    error: status >= 500 ? 'Error interno del servidor' : error.message,
    detalles: Array.isArray(error.detalles) ? error.detalles : []
  });
}

module.exports = errorHandler;

