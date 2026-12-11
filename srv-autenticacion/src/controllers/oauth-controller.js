const oauthService = require('../services/oauth-service');
const env = require('../config/env');

async function startGoogle(req, res) {
  res.redirect(await oauthService.start('google', req.query.redirect_uri));
}

async function callbackGoogle(req, res) {
  res.redirect(await oauthService.callback('google', req.query));
}

async function startFacebook(req, res) {
  res.redirect(await oauthService.start('facebook'));
}

async function callbackFacebook(req, res) {
  res.redirect(await oauthService.callback('facebook', req.query));
}

async function token(req, res) {
  res.json(await oauthService.exchangeCode(req.body && req.body.code));
}

async function result(req, res) {
  if (!req.query.code) {
    return res.status(400).json({
      error: 'No se recibio un codigo OAuth',
      detalles: []
    });
  }
  if (env.webRedirectUrl) {
    const redirect = new URL(env.webRedirectUrl);
    redirect.searchParams.set('code', req.query.code);
    return res.redirect(redirect.toString());
  }

  return res.json({
    mensaje: 'OAuth completado. Envie este codigo a POST /api/auth/oauth/token.',
    codigo: req.query.code
  });
}

module.exports = {
  startGoogle,
  callbackGoogle,
  startFacebook,
  callbackFacebook,
  token,
  result
};

