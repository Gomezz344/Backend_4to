const RedSocial = require('../models/red-social');
const repository = require('../repositories/red-social-repository');
const positiveId = require('../utils/positive-id');
const HttpError = require('../utils/http-error');

async function list() { return repository.findAll(); }
async function create(body) { return repository.create(new RedSocial(body || {})); }

async function update(id, body) {
  const red = await repository.update(positiveId(id), new RedSocial(body || {}));
  if (!red) throw new HttpError(404, 'Red social no encontrada');
  return red;
}

async function remove(id) {
  if (!await repository.remove(positiveId(id))) {
    throw new HttpError(404, 'Red social no encontrada');
  }
}

module.exports = { list, create, update, remove };

