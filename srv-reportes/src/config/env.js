require('dotenv').config();

for (const name of ['JWT_SECRET', 'GESTION_URL']) {
  if (!process.env[name]) throw new Error('Falta la variable de entorno ' + name);
}

module.exports = {
  port: Number(process.env.PORT || 3002),
  jwtSecret: process.env.JWT_SECRET,
  jwtIssuer: process.env.JWT_ISSUER || 'backend-personal',
  gestionUrl: process.env.GESTION_URL.replace(/\/+$/, ''),
  httpTimeoutMs: Number(process.env.HTTP_TIMEOUT_MS || 90_000)
};

