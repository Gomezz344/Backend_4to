const HttpError = require('../utils/http-error');

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;

  constructor({ redSocialId, usuarioId, urlPerfil }) {
    this.redSocialId = redSocialId;
    this.usuarioId = usuarioId;
    this.urlPerfil = urlPerfil;
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(value) { this.#redSocialId = value; }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(value) { this.#usuarioId = value; }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(value) {
    if (typeof value !== 'string' || !/^https?:\/\/\S+$/i.test(value.trim()) || value.trim().length > 500) {
      throw new HttpError(400, 'La URL del perfil no es valida', [
        { campo: 'urlPerfil', motivo: 'Debe comenzar con http:// o https://' }
      ]);
    }
    this.#urlPerfil = value.trim();
  }
}

module.exports = PerfilSocial;

