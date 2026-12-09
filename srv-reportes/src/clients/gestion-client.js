const env = require('../config/env');
const HttpError = require('../utils/http-error');

async function request(path, token, timeoutMs = env.httpTimeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(env.gestionUrl + path, {
      headers: { authorization: 'Bearer ' + token },
      signal: controller.signal
    });
    let body = null;
    try { body = await response.json(); } catch (error) { body = null; }

    if (response.status === 401) {
      throw new HttpError(401, 'Token rechazado por srv-gestion');
    }
    if (!response.ok) {
      throw new HttpError(502, 'srv-gestion no pudo entregar los datos');
    }
    return body;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (error.name === 'AbortError') {
      throw new HttpError(503, 'srv-gestion tardo demasiado en responder');
    }
    console.error('Error llamando a srv-gestion:', error.message);
    throw new HttpError(502, 'srv-gestion no esta disponible');
  } finally {
    clearTimeout(timeout);
  }
}

async function getPersonas(token) {
  const rows = await request('/api/usuarios', token);
  if (!Array.isArray(rows)) throw new HttpError(502, 'Respuesta invalida de srv-gestion');

  return Promise.all(rows.map(async (row) => {
    try {
      return await request('/api/usuarios/' + row.id, token, 15000);
    } catch (error) {
      console.error('No se pudo cargar el detalle de la persona ' + row.id + ':', error.message);
      return row;
    }
  }));
}

module.exports = { getPersonas };

