const Telefono = require('../models/telefono');
const repository = require('../repositories/telefono-repository');
const positiveId = require('../utils/positive-id');
const HttpError = require('../utils/http-error');

function build(body) {
  const usuarioId = positiveId(body && body.usuarioId, 'usuarioId');
  return new Telefono({
    usuarioId,
    numero: body.numero,
    tipo: body.tipo,
    activo: body.activo
  });
}

async function list(usuarioId) {
  return repository.findAll(usuarioId === undefined ? undefined : positiveId(usuarioId, 'usuarioId'));
}

async function create(body) { return repository.create(build(body || {})); }

async function update(id, body) {
  const telefono = await repository.update(positiveId(id), build(body || {}));
  if (!telefono) throw new HttpError(404, 'Telefono no encontrado');
  return telefono;
}

async function remove(id) {
  if (!await repository.remove(positiveId(id))) {
    throw new HttpError(404, 'Telefono no encontrado');
  }
}

module.exports = { list, create, update, remove };

