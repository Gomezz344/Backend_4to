const HttpError = require('../utils/http-error');

class Usuario {
  #nombres;
  #apellidos;
  #fechaNacimiento;
  #ciudad;

  constructor({ nombres, apellidos, fechaNacimiento, ciudad }) {
    this.nombres = nombres;
    this.apellidos = apellidos;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudad = ciudad;
  }

  get nombres() { return this.#nombres; }
  set nombres(value) { this.#nombres = this.#text(value, 'nombres', 100); }
  get apellidos() { return this.#apellidos; }
  set apellidos(value) { this.#apellidos = this.#text(value, 'apellidos', 100); }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new HttpError(400, 'La fecha de nacimiento debe usar YYYY-MM-DD', [
        { campo: 'fechaNacimiento', motivo: 'Formato invalido' }
      ]);
    }
    const parsed = new Date(value + 'T00:00:00Z');
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value || parsed > today) {
      throw new HttpError(400, 'La fecha de nacimiento no es valida', [
        { campo: 'fechaNacimiento', motivo: 'No puede ser futura' }
      ]);
    }
    this.#fechaNacimiento = value;
  }
  get ciudad() { return this.#ciudad; }
  set ciudad(value) { this.#ciudad = this.#text(value, 'ciudad', 100); }

  #text(value, campo, max) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
      throw new HttpError(400, 'El campo ' + campo + ' no es valido', [
        { campo, motivo: 'Es obligatorio y no puede superar ' + max + ' caracteres' }
      ]);
    }
    return value.trim();
  }
}

module.exports = Usuario;

