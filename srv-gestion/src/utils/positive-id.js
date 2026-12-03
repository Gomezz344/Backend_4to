const HttpError = require('./http-error');

module.exports = function positiveId(value, campo = 'id') {
  if (!/^[1-9]\d*$/.test(String(value))) {
    throw new HttpError(400, 'El identificador no es valido', [
      { campo, motivo: 'Debe ser un entero positivo' }
    ]);
  }
  return Number(value);
};

