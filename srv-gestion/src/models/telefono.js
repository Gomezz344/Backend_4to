const HttpError = require('../utils/http-error');

class Telefono {
  #usuarioId;
  #numero;
  #tipo;
  #activo;

  constructor({ usuarioId, numero, tipo, activo = true }) {
    this.usuarioId = usuarioId;
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
  }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(value) { this.#usuarioId = value; }
  get numero() { return this.#numero; }
  set numero(value) {
    if (typeof value !== 'string' || !/^\+?\d{7,15}$/.test(value.trim())) {
      throw new HttpError(400, 'El telefono no es valido', [
        { campo: 'numero', motivo: 'Debe tener entre 7 y 15 digitos' }
      ]);
    }
    this.#numero = value.trim();
  }
  get tipo() { return this.#tipo; }
  set tipo(value) {
    if (!['Celular', 'Fijo', 'Trabajo', 'Otro'].includes(value)) {
      throw new HttpError(400, 'El tipo de telefono no es valido', [
        { campo: 'tipo', motivo: 'Use Celular, Fijo, Trabajo u Otro' }
      ]);
    }
    this.#tipo = value;
  }
  get activo() { return this.#activo; }
  set activo(value) {
    if (typeof value !== 'boolean') {
      throw new HttpError(400, 'El estado del telefono no es valido', [
        { campo: 'activo', motivo: 'Debe ser booleano' }
      ]);
    }
    this.#activo = value;
  }
}

module.exports = Telefono;

