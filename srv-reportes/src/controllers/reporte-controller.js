const gestionClient = require('../clients/gestion-client');
const reporteFacade = require('../services/reporte-facade');

async function personas(req, res) {
  const token = req.get('authorization').replace(/^Bearer\s+/i, '');
  const rows = await gestionClient.getPersonas(token);
  reporteFacade.generarReporte(rows, req.user.email, res);
}

module.exports = { personas };

