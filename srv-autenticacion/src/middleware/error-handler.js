function errorHandler(error, req, res, next) {
  console.error('[' + req.method + ' ' + req.originalUrl + ']', error);
  if (res.headersSent) return next(error);

  const status = Number.isInteger(error.status)
    ? error.status
    : error.code === '23505' ? 409 : 500;
  const message = status === 409
    ? 'El correo ya esta registrado'
    : status >= 500 ? 'Error interno del servidor' : error.message;

  res.status(status).json({
    error: message || 'Error de solicitud',
    detalles: Array.isArray(error.detalles) ? error.detalles : []
  });
}

module.exports = errorHandler;

