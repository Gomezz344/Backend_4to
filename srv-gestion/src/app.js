const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const errorHandler = require('./middleware/error-handler');
const usuarioRoutes = require('./routes/usuario-routes');
const telefonoRoutes = require('./routes/telefono-routes');
const redSocialRoutes = require('./routes/red-social-routes');
const perfilSocialRoutes = require('./routes/perfil-social-routes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    servicio: 'srv-gestion',
    estado: 'activo'
  });
});

app.use('/api/usuarios', usuarioRoutes);
app.use('/api/telefonos', telefonoRoutes);
app.use('/api/redes-sociales', redSocialRoutes);
app.use('/api/perfiles-sociales', perfilSocialRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    detalles: []
  });
});

app.use(errorHandler);

module.exports = app;

