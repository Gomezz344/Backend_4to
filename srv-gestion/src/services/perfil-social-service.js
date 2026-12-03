const PerfilSocial = require('../models/perfil-social');
const repository = require('../repositories/perfil-social-repository');
const positiveId = require('../utils/positive-id');
const HttpError = require('../utils/http-error');

function build(body, redSocialId, usuarioId) {
  const perfil = new PerfilSocial({
    redSocialId: positiveId(redSocialId || body.redSocialId, 'redSocialId'),
    usuarioId: positiveId(usuarioId || body.usuarioId, 'usuarioId'),
    urlPerfil: body.urlPerfil
  });
  return perfil;
}

async function list(usuarioId) {
  return repository.findAll(usuarioId === undefined ? undefined : positiveId(usuarioId, 'usuarioId'));
}

async function create(body) {
  const perfil = build(body || {}, body && body.redSocialId, body && body.usuarioId);
  return repository.create(perfil);
}

async function update(redSocialId, usuarioId, body) {
  const perfil = build(body || {}, redSocialId, usuarioId);
  const updated = await repository.update(perfil.redSocialId, perfil.usuarioId, perfil.urlPerfil);
  if (!updated) throw new HttpError(404, 'Perfil social no encontrado');
  return updated;
}

async function remove(redSocialId, usuarioId) {
  const deleted = await repository.remove(
    positiveId(redSocialId, 'redSocialId'),
    positiveId(usuarioId, 'usuarioId')
  );
  if (!deleted) throw new HttpError(404, 'Perfil social no encontrado');
}

module.exports = { list, create, update, remove };

