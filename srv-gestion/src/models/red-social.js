const HttpError = require('../utils/http-error');

class RedSocial {
  #nombre;

  constructor({ nombre }) {
    this.nombre = nombre;
  }

  get nombre() { return this.#nombre; }
  set nombre(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 50) {
      throw new HttpError(400, 'El nombre de la red social no es valido', [
        { campo: 'nombre', motivo: 'Es obligatorio y no puede superar 50 caracteres' }
      ]);
    }
    this.#nombre = value.trim();
  }
}

module.exports = RedSocial;

