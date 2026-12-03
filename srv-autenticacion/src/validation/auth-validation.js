const HttpError = require('../utils/http-error');

function email(value) {
  if (typeof value !== 'string' || value.trim() !== value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new HttpError(400, 'El correo no es valido', [
      { campo: 'correo', motivo: 'Use un correo valido sin espacios' }
    ]);
  }
  return value.toLowerCase();
}

function password(value) {
  if (typeof value !== 'string' || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value)) {
    throw new HttpError(400, 'La contraseña no es valida', [
      { campo: 'password', motivo: 'Minimo 8 caracteres, mayuscula, minuscula y numero' }
    ]);
  }
  return value;
}

function name(value) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 150) {
    throw new HttpError(400, 'El nombre no es valido', [
      { campo: 'nombre', motivo: 'Es obligatorio y no puede superar 150 caracteres' }
    ]);
  }
  return value.trim();
}

function code(value) {
  if (typeof value !== 'string' || !/^\d{6}$/.test(value)) {
    throw new HttpError(400, 'El codigo no es valido', [
      { campo: 'codigo', motivo: 'Debe tener 6 digitos' }
    ]);
  }
  return value;
}

module.exports = { email, password, name, code };

