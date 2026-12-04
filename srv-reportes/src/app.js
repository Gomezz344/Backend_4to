const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const reporteRoutes = require('./routes/reporte-routes');
const errorHandler = require('./middleware/error-handler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({ servicio: 'srv-reportes', estado: 'activo' });
});

app.use('/api/reportes', reporteRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
});

app.use(errorHandler);

module.exports = app;

