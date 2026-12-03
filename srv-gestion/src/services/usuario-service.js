const Usuario = require('../models/usuario');
const repository = require('../repositories/usuario-repository');
const HttpError = require('../utils/http-error');
const positiveId = require('../utils/positive-id');

function buildUsuario(body) {
  return new Usuario({
    nombres: body.nombres,
    apellidos: body.apellidos,
    fechaNacimiento: body.fechaNacimiento,
    ciudad: body.ciudad
  });
}

async function list() { return repository.findAll(); }

async function get(id) {
  const usuario = await repository.findByIdWithRelations(positiveId(id));
  if (!usuario) throw new HttpError(404, 'Persona no encontrada');
  return usuario;
}

async function create(body) {
  return repository.create(buildUsuario(body || {}));
}

async function update(id, body) {
  const usuario = await repository.update(positiveId(id), buildUsuario(body || {}));
  if (!usuario) throw new HttpError(404, 'Persona no encontrada');
  return usuario;
}

async function remove(id) {
  const deleted = await repository.softDelete(positiveId(id));
  if (!deleted) throw new HttpError(404, 'Persona no encontrada');
}

module.exports = { list, get, create, update, remove };

