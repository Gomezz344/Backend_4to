const service = require('../services/auth-service');

async function register(req, res) {
  res.status(201).json(await service.register(req.body));
}

async function verify(req, res) {
  const source = req.method === 'GET' ? req.query : req.body;
  res.json(await service.verify(source.correo, source.codigo));
}

async function resend(req, res) {
  res.json(await service.resend(req.body && req.body.correo));
}

async function login(req, res) {
  res.json(await service.login(req.body));
}

async function profile(req, res) {
  res.json(await service.profile(req.user.sub));
}

async function accounts(req, res) {
  res.json(await service.accounts());
}

module.exports = { register, verify, resend, login, profile, accounts };

