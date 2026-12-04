const HttpError = require('../../utils/http-error');
const env = require('../../config/env');

function assertConfig() {
  if (!env.google.clientId || !env.google.clientSecret || !env.google.redirectUri) {
    throw new HttpError(500, 'Google OAuth no esta configurado');
  }
}

function authorizationUrl(state) {
  assertConfig();
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: env.google.clientId,
    redirect_uri: env.google.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'offline',
    prompt: 'select_account'
  });
  return url.toString();
}

async function exchange(code) {
  assertConfig();
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.google.clientId,
      client_secret: env.google.clientSecret,
      redirect_uri: env.google.redirectUri,
      grant_type: 'authorization_code'
    })
  });
  if (!tokenResponse.ok) throw new HttpError(400, 'Google rechazo el codigo OAuth');
  const tokens = await tokenResponse.json();
  const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { authorization: 'Bearer ' + tokens.access_token }
  });
  if (!profileResponse.ok) throw new HttpError(400, 'No se pudo consultar el perfil de Google');
  return profileResponse.json();
}

module.exports = { authorizationUrl, exchange };

