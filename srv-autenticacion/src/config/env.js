require('dotenv').config();

const required = ['DATABASE_URL', 'JWT_SECRET'];
for (const name of required) {
  if (!process.env[name]) throw new Error('Falta la variable de entorno ' + name);
}

module.exports = {
  port: Number(process.env.PORT || 3001),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtIssuer: process.env.JWT_ISSUER || 'backend-personal',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID,
    templateId: process.env.EMAILJS_TEMPLATE_ID,
    publicKey: process.env.EMAILJS_PUBLIC_KEY,
    privateKey: process.env.EMAILJS_PRIVATE_KEY
  },
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:3001'
  ,
  appRedirectUrl: process.env.APP_REDIRECT_URL ||
    'http://localhost:3001/api/auth/oauth/resultado',
  webRedirectUrl: process.env.WEB_REDIRECT_URL || '',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI
  },
  facebook: {
    clientId: process.env.FACEBOOK_CLIENT_ID,
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    redirectUri: process.env.FACEBOOK_REDIRECT_URI,
    graphVersion: process.env.FACEBOOK_GRAPH_VERSION || 'v27.0'
  }
};

