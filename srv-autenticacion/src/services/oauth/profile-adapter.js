const HttpError = require('../../utils/http-error');

function adaptGoogle(profile) {
  if (!profile || !profile.sub || !profile.email) {
    throw new HttpError(400, 'Google no entrego un correo valido');
  }
  return {
    proveedor: 'google',
    proveedorUsuarioId: profile.sub,
    correo: profile.email.toLowerCase(),
    nombre: profile.name || profile.email.split('@')[0]
  };
}

function adaptFacebook(profile) {
  if (!profile || !profile.id || !profile.email) {
    throw new HttpError(400, 'Facebook no entrego un correo valido');
  }
  return {
    proveedor: 'facebook',
    proveedorUsuarioId: profile.id,
    correo: profile.email.toLowerCase(),
    nombre: profile.name || profile.email.split('@')[0]
  };
}

module.exports = { adaptGoogle, adaptFacebook };

