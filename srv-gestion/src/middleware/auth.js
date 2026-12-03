const jwt = require('jsonwebtoken');
const env = require('../config/env');

function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ error: 'Token requerido', detalles: [] });
  }

  try {
    req.user = jwt.verify(match[1], env.jwtSecret, {
      algorithms: ['HS256'],
      issuer: env.jwtIssuer
    });
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalido o expirado', detalles: [] });
  }
}

module.exports = requireAuth;

