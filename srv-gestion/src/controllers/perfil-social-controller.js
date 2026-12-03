const service = require('../services/perfil-social-service');

async function list(req, res) {
  res.json(await service.list(req.params.usuarioId));
}
async function create(req, res) { res.status(201).json(await service.create(req.body)); }
async function update(req, res) {
  res.json(await service.update(req.params.redSocialId, req.params.usuarioId, req.body));
}
async function remove(req, res) {
  await service.remove(req.params.redSocialId, req.params.usuarioId);
  res.status(204).send();
}

module.exports = { list, create, update, remove };

