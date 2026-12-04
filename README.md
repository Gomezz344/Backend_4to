# Backend de gestión de personal

Backend compuesto por tres microservicios independientes:

| Servicio | Puerto | Responsabilidad |
| --- | ---: | --- |
| srv-gestion | 3000 | Personas, teléfonos, redes y perfiles sociales |
| srv-autenticacion | 3001 | Registro, correo verificado, login y OAuth |
| srv-reportes | 3002 | Reporte PDF del personal |

La base de datos es PostgreSQL en Supabase. Los scripts están en la carpeta
database y se ejecutan en este orden:

1. database/001_schemas.sql
2. database/002_personal_management.sql
3. database/003_authentication.sql

## Requisitos

- Node.js 20.12 o superior.
- Un proyecto PostgreSQL en Supabase.
- Un secreto JWT igual en los tres servicios.
- EmailJS configurado para el servicio de autenticación.
- Credenciales OAuth de Google y Facebook para esos flujos.

## Ejecución local

En cada servicio, copiar el archivo .env.example como .env y completar sus
variables. Los tres servicios deben usar el mismo JWT_SECRET y JWT_ISSUER.

    cd srv-gestion
    npm install
    npm run dev

    cd srv-autenticacion
    npm install
    npm run dev

    cd srv-reportes
    npm install
    npm run dev

Comprobar:

- http://localhost:3000/
- http://localhost:3001/
- http://localhost:3002/

## Endpoints principales

### Autenticación

| Método | Ruta |
| --- | --- |
| POST | /api/auth/registro |
| POST/GET | /api/auth/verificar |
| POST | /api/auth/reenviar-verificacion |
| POST | /api/auth/login |
| GET | /api/auth/perfil |
| GET | /api/auth/google |
| GET | /api/auth/facebook |
| POST | /api/auth/oauth/token |

### Gestión

Todas las rutas requieren Authorization: Bearer TOKEN.

| Recurso | Operaciones |
| --- | --- |
| /api/usuarios | GET, POST |
| /api/usuarios/:id | GET, PUT, DELETE |
| /api/telefonos | GET, POST |
| /api/telefonos/:id | PUT, DELETE |
| /api/redes-sociales | GET, POST |
| /api/redes-sociales/:id | PUT, DELETE |
| /api/perfiles-sociales | GET, POST |
| /api/perfiles-sociales/:redSocialId/:usuarioId | PUT, DELETE |

### Reportes

GET /api/reportes/personas requiere JWT y devuelve un archivo PDF.

## Patrones implementados

| Patrón | Ubicación | Uso |
| --- | --- | --- |
| Repository | src/repositories de gestión y autenticación | Aislar consultas SQL |
| Strategy | srv-autenticacion/src/services/oauth | Intercambiar OAuth por proveedor |
| Adapter | srv-autenticacion/src/services/oauth/profile-adapter.js | Normalizar perfiles externos |
| Facade | srv-reportes/src/services/reporte-facade.js | Organizar y generar el PDF |

## Seguridad

- Las consultas SQL usan parámetros.
- Los JWT usan HS256 y nunca se envían en URLs.
- Las contraseñas se almacenan con bcrypt.
- Los códigos de correo y OAuth se almacenan como hash.
- Los secretos solo se configuran mediante .env.
- No subir archivos .env al repositorio.

## Despliegue

Desplegar cada carpeta como un servicio independiente en Render o Vercel.
Configurar PORT, DATABASE_URL, JWT_SECRET, JWT_ISSUER y las demás variables
específicas desde el panel de la plataforma.

En producción, GESTION_URL, APP_REDIRECT_URL y las URLs OAuth deben usar HTTPS
y coincidir exactamente con las URLs registradas en Google y Meta.

