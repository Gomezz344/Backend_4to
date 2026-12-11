const crypto = require('crypto');
const repository = require('../repositories/auth-repository');
const HttpError = require('../utils/http-error');
const env = require('../config/env');
const google = require('./oauth/google-strategy');
const facebook = require('./oauth/facebook-strategy');
const adapter = require('./oauth/profile-adapter');
const jwt = require('jsonwebtoken');

const strategies = { google, facebook };

function hash(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function randomValue() {
  return crypto.randomBytes(32).toString('hex');
}

function getStrategy(provider) {
  const strategy = strategies[provider];
  if (!strategy) throw new HttpError(400, 'Proveedor OAuth no soportado');
  return strategy;
}

async function start(provider, returnUri) {
  const strategy = getStrategy(provider);
  const finalRedirect = returnUri || env.appRedirectUrl;

  if (finalRedirect !== env.appRedirectUrl && finalRedirect !== 'mobilepersonal://auth') {
    throw new HttpError(400, 'Redireccion OAuth no permitida');
  }

  const state = randomValue();
  const authorization = strategy.authorizationUrl(state);
  await repository.createOAuthState({
    stateHash: hash(state),
    proveedor: provider,
    redirectUri: finalRedirect,
    venceEn: new Date(Date.now() + 10 * 60 * 1000)
  });
  return authorization;
}

async function callback(provider, query) {
  if (query.error) throw new HttpError(400, 'El usuario cancelo el inicio de sesion');
  if (!query.state || !query.code) throw new HttpError(400, 'Faltan parametros OAuth');

  const state = await repository.consumeOAuthState(hash(query.state));
  if (!state || state.proveedor !== provider) {
    throw new HttpError(400, 'State OAuth invalido, usado o vencido');
  }

  const strategy = getStrategy(provider);
  const rawProfile = await strategy.exchange(query.code);
  const profile = provider === 'google'
    ? adapter.adaptGoogle(rawProfile)
    : adapter.adaptFacebook(rawProfile);
  const account = await repository.findOrCreateOAuthAccount(profile);
  const code = randomValue();
  await repository.createOAuthCode({
    codeHash: hash(code),
    cuentaId: account.id,
    venceEn: new Date(Date.now() + 5 * 60 * 1000)
  });

  const redirect = new URL(state.redirect_uri || env.appRedirectUrl);
  redirect.searchParams.set('code', code);
  return redirect.toString();
}

async function exchangeCode(code) {
  if (typeof code !== 'string' || code.length < 20) {
    throw new HttpError(401, 'Codigo OAuth invalido, usado o vencido');
  }
  const row = await repository.consumeOAuthCode(hash(code));
  if (!row) throw new HttpError(401, 'Codigo OAuth invalido, usado o vencido');
  const account = await repository.findById(row.cuenta_id);
  if (!account) throw new HttpError(401, 'Cuenta OAuth no encontrada');
  const token = jwt.sign(
    { sub: String(account.id), email: account.correo },
    env.jwtSecret,
    { algorithm: 'HS256', issuer: env.jwtIssuer, expiresIn: env.jwtExpiresIn }
  );
  return { token, tipo: 'Bearer', expiraEn: env.jwtExpiresIn };
}

module.exports = { start, callback, exchangeCode };

