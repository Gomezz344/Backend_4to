const service = require('../services/usuario-service');

async function list(req, res) { res.json(await service.list()); }
async function get(req, res) { res.json(await service.get(req.params.id)); }
async function create(req, res) { res.status(201).json(await service.create(req.body)); }
async function update(req, res) { res.json(await service.update(req.params.id, req.body)); }
async function remove(req, res) {
  await service.remove(req.params.id);
  res.status(204).send();
}

module.exports = { list, get, create, update, remove };

