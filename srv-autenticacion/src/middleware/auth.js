const jwt = require('jsonwebtoken');
const env = require('../config/env');

module.exports = function requireAuth(req, res, next) {
  const match = (req.get('authorization') || '').match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error: 'Token requerido', detalles: [] });

  try {
    req.user = jwt.verify(match[1], env.jwtSecret, {
      algorithms: ['HS256'],
      issuer: env.jwtIssuer
    });
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token invalido o expirado', detalles: [] });
  }
};

