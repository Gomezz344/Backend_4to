const HttpError = require('../../utils/http-error');
const env = require('../../config/env');

function assertConfig() {
  if (!env.facebook.clientId || !env.facebook.clientSecret || !env.facebook.redirectUri) {
    throw new HttpError(500, 'Facebook OAuth no esta configurado');
  }
}

function authorizationUrl(state) {
  assertConfig();
  const url = new URL('https://www.facebook.com/' + env.facebook.graphVersion + '/dialog/oauth');
  url.search = new URLSearchParams({
    client_id: env.facebook.clientId,
    redirect_uri: env.facebook.redirectUri,
    response_type: 'code',
    scope: 'email public_profile',
    state
  });
  return url.toString();
}

async function exchange(code) {
  assertConfig();
  const tokenUrl = new URL(
    'https://graph.facebook.com/' + env.facebook.graphVersion + '/oauth/access_token'
  );
  tokenUrl.search = new URLSearchParams({
    client_id: env.facebook.clientId,
    client_secret: env.facebook.clientSecret,
    redirect_uri: env.facebook.redirectUri,
    code
  });
  const tokenResponse = await fetch(tokenUrl);
  if (!tokenResponse.ok) throw new HttpError(400, 'Facebook rechazo el codigo OAuth');
  const tokens = await tokenResponse.json();
  if (!tokens.access_token) throw new HttpError(400, 'Facebook no entrego un token');

  const profileUrl = new URL(
    'https://graph.facebook.com/' + env.facebook.graphVersion + '/me'
  );
  profileUrl.search = new URLSearchParams({
    fields: 'id,name,email',
    access_token: tokens.access_token
  });
  const profileResponse = await fetch(profileUrl);
  if (!profileResponse.ok) throw new HttpError(400, 'No se pudo consultar el perfil de Facebook');
  return profileResponse.json();
}

module.exports = { authorizationUrl, exchange };

