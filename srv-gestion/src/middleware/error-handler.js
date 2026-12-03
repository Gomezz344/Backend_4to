function errorHandler(error, req, res, next) {
  console.error('[' + req.method + ' ' + req.originalUrl + ']', error);

  if (res.headersSent) {
    return next(error);
  }

  const status = Number.isInteger(error.status)
    ? error.status
    : error.code === '23505'
      ? 409
      : error.code === '23503'
        ? 409
        : 500;
  const detalles = Array.isArray(error.detalles) ? error.detalles : [];
  const message = status === 409
    ? error.code === '23505'
      ? 'El registro ya existe'
      : 'No se puede eliminar porque tiene registros asociados'
    : status >= 500
      ? 'Error interno del servidor'
      : error.message;

  return res.status(status).json({
    error: message || 'Error de solicitud',
    detalles
  });
}

module.exports = errorHandler;

