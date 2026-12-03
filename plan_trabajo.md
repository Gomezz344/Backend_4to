# Plan de trabajo — Backend de gestión de personal (4.º trimestre)

**Responsable:** Emmanuel Gómez Vélez
**Programa:** Tecnología en Análisis y Desarrollo de Software — SENA
**Basado en:** `Backend_F_4to_Trim.docx`

---

## 0. Supuestos y puntos por aclarar

1. **Base de datos:** el enunciado inicial menciona MySQL, pero el documento de requisitos exige **PostgreSQL en Supabase** (numerales 8.1 y 9.4), con esquemas `authentication` y `personal_management`. Este plan sigue el documento. Si el instructor confirma MySQL, solo cambian las fases 1, 2 y 3 (driver, scripts y códigos de error).
2. **Fechas:** el documento no trae fechas de entrega. El cronograma usa **días estimados** y deja las fechas reales para completar en la sección 5.
3. **Trabajo individual:** se asume que todo el desarrollo lo hace una sola persona. Si hay equipo, se reparte por microservicio (una rama por persona).
4. **Revisión en clase:** la app React Native la revisa otro instructor, así que los endpoints deben estar desplegados y estables antes de esa fecha.

---

## 1. Objetivo

Desarrollar en **Node.js + Express** el backend de una solución para administrar personas, teléfonos y perfiles en redes sociales, con:

- Arquitectura de **tres microservicios** independientes.
- Inicio de sesión con **Google**, **Facebook** (OAuth 2.0, *Authorization Code*) y **correo verificado con EmailJS**.
- **Reporte en PDF** de todo el personal registrado, generado con un paquete de npm.
- Patrones de diseño, validación de datos, encapsulamiento y gestión de errores con `try/catch`.
- **Despliegue funcionando** en Vercel o Render, listo para consumirse desde React Native.

## 2. Alcance

| Incluye | No incluye |
| --- | --- |
| 3 microservicios (autenticación, gestión, reportes) | La app React Native (la consume, no la construye) |
| CRUD de personas, teléfonos, redes sociales y perfiles sociales | Supabase Auth (el login se implementa a mano) |
| Registro, verificación y reenvío de correo | Tablas en el esquema `public` de Supabase |
| OAuth 2.0 con Google y Facebook + código de un solo uso | Guardar archivos PDF en el servidor |
| Reporte PDF con paginación, tildes y eñes | Fusionar ramas de servicio entre sí o en `main` |
| README, colección de Postman y evidencias | |

## 3. Arquitectura

| Microservicio | Rama | Puerto local | Datos | Responsabilidad |
| --- | --- | --- | --- | --- |
| Autenticación | `srv-autenticacion` | 3001 | Esquema `authentication` | Registro, verificación de correo, login y emisión del JWT |
| Gestión de personal | `srv-gestion` | 3000 | Esquema `personal_management` | Personas, teléfonos, redes sociales y perfiles sociales |
| Reportes | `srv-reportes` | 3002 | Sin base propia | Genera el PDF con datos de gestión (por HTTPS) |

**Reglas que se respetan en todo el proyecto**

- Cada servicio tiene su propio `package.json`, `.env` y `npm start`, y se despliega por separado.
- Ningún servicio consulta las tablas de otro.
- Capas: `rutas → middleware → controladores → services → modelos`.
- Cada servicio protegido verifica el JWT por sí mismo (401 si falta, es falso o expiró).
- Los tres usan el mismo `JWT_SECRET` y el mismo formato de error: `{ "error": "mensaje", "detalles": [] }`.
- Sesión por `Authorization: Bearer <token>`, sin cookies.
- Consultas SQL siempre parametrizadas.

**Estructura sugerida de cada rama de servicio**

```
/
├── package.json
├── .env.example
├── .gitignore
├── README.md
└── src/
    ├── index.js            (arranque, toma PORT)
    ├── app.js              (Express, CORS, GET /)
    ├── config/             (variables de entorno, conexión)
    ├── routes/
    ├── middleware/         (JWT, validación, manejador de errores)
    ├── controllers/
    ├── services/
    ├── models/             (clases con campos privados #)
    └── patterns/           (implementaciones propias)
```

## 4. Ramas del repositorio

| Rama | Contenido | ¿Se despliega? |
| --- | --- | --- |
| `main` | README general, scripts SQL, colección de Postman, evidencias | No |
| `srv-autenticacion` | Solo el microservicio de autenticación | Sí |
| `srv-gestion` | Solo el microservicio de gestión | Sí |
| `srv-reportes` | Solo el microservicio de reportes | Sí |

---

## 5. Fases y cronograma

> Completar la columna **Fechas** con las fechas reales una vez se conozcan los plazos.

| Fase | Descripción | Duración estimada | Fechas |
| --- | --- | --- | --- |
| 0 | Preparación de cuentas y repositorio | 1 día | |
| 1 | Base de datos y scripts SQL | 1–2 días | |
| 2 | Microservicio de gestión de personal | 3–4 días | |
| 3 | Microservicio de autenticación | 5–6 días | |
| 4 | Microservicio de reportes | 2–3 días | |
| 5 | Calidad transversal (patrones, validación, errores) | Se hace dentro de las fases 2–4 | |
| 6 | Despliegue en la nube | 2 días | |
| 7 | Documentación, Postman y pruebas finales | 2 días | |
| — | Colchón para imprevistos | 2 días | |

**Orden recomendado:** gestión → autenticación → reportes. Gestión es la base de datos del reporte, y autenticación emite el JWT que los otros dos verifican (mientras tanto se puede generar un token de prueba con el mismo `JWT_SECRET`).

### Fase 0 — Preparación

- [ ] Crear el repositorio en GitHub y las ramas `main`, `srv-autenticacion`, `srv-gestion`, `srv-reportes`.
- [ ] Verificar Node.js 20.12 o superior.
- [ ] Crear proyecto en **Supabase** (plan gratuito: 2 proyectos, 500 MB, se pausa tras una semana sin actividad).
- [ ] Crear cuenta en **EmailJS**: servicio, plantilla de verificación y claves pública y privada (plan gratuito: 200 envíos/mes, 2 plantillas, 1 petición/segundo).
- [ ] Registrar la app en **Google Cloud Console** (credenciales OAuth 2.0) y en **Meta for Developers** (Facebook Login).
- [ ] Crear cuentas en **Render** y/o **Vercel** y decidir dónde va cada servicio.
- [ ] Generar un `JWT_SECRET` largo y aleatorio (el mismo para los tres servicios).

### Fase 1 — Base de datos (Supabase / PostgreSQL)

- [ ] Crear los esquemas `authentication` y `personal_management` (nunca tablas en `public`).
- [ ] Script SQL de `personal_management`: `USUARIO`, `TELEFONO`, `RED_SOCIAL`, `PERFIL_SOCIAL`, con claves y relaciones, ampliando columnas cortas (por ejemplo `url_perfil`).
- [ ] Script SQL de `authentication`: cuentas, identidades de proveedor, verificaciones de correo (hash, vencimiento, intentos, uso único), estados de OAuth y códigos de un solo uso.
- [ ] Adaptar de MySQL a PostgreSQL lo que se reutilice de las clases 10 y 11 (identity en vez de `AUTO_INCREMENT`, `RETURNING id`, códigos `23505` y `23503`, nombres en minúsculas).
- [ ] Probar la conexión por el **pooler** con SSL (Render: modo *session*, puerto 5432; Vercel: modo *transaction*, puerto 6543, con `{ prepare: false }`).
- [ ] Guardar los scripts en `main`.

### Fase 2 — `srv-gestion` (puerto 3000)

**Endpoints (todos exigen token)**

| Recurso | Endpoints |
| --- | --- |
| Personas | `GET /api/usuarios` · `GET /api/usuarios/:id` (con teléfonos y perfiles) · `POST` · `PUT /:id` · `DELETE /:id` |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST` · `PUT /:id` · `DELETE /:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST` · `PUT /:id` · `DELETE /:id` |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST` · `PUT` y `DELETE /:redSocialId/:usuarioId` |

**Tareas**

- [ ] Estructura por capas, `GET /` de estado y toma del puerto desde `PORT`.
- [ ] Middleware JWT (HS256) que responde 401.
- [ ] Clases de dominio con campos privados `#` y getters/setters que validan.
- [ ] Repositorios con SQL parametrizado.
- [ ] Reglas de negocio:
  - [ ] Borrado **lógico** de personas (`estado = 0`) y listados solo con activas.
  - [ ] Edad **calculada en el servidor**; fecha de nacimiento no futura.
  - [ ] Tipos de teléfono: Celular, Fijo, Trabajo u Otro.
  - [ ] Persona sin dos perfiles en la misma red (409).
  - [ ] No eliminar una red con perfiles asociados (409).
- [ ] Endpoint que entregue personas **con teléfonos y perfiles juntos** (lo necesita reportes).
- [ ] Manejador de errores central (23505 → 409, 23503 → 400 o 409 según insertar o borrar).
- [ ] Probar cada endpoint en Postman.

### Fase 3 — `srv-autenticacion` (puerto 3001)

**3.1 Ingreso por correo con verificación**

- [ ] `POST /api/auth/registro` (correo, password, nombre): 201, cuenta pendiente de verificación, 409 si el correo ya existe.
- [ ] Hash de contraseña con sal (recomendado: bcrypt, Argon2 o `crypto.scrypt`).
- [ ] Código o enlace de verificación aleatorio, de un solo uso, **guardado como hash**, con vencimiento (código: 15 min; enlace: 24 h) y máximo 5 intentos por código.
- [ ] Envío con `@emailjs/nodejs` desde el backend; si falla, informar el error sin detener el servicio.
- [ ] `POST` o `GET /api/auth/verificar` (código o enlace): 200 o 400 si es inválido, usado o vencido.
- [ ] `POST /api/auth/reenviar-verificacion` (anula la anterior).
- [ ] `POST /api/auth/login`: 200 con token; 401 con el mismo mensaje para correo inexistente o clave errada; 403 si la cuenta no está verificada.

**3.2 OAuth 2.0 con Google y Facebook**

- [ ] `GET /api/auth/google` y `/google/callback`; `GET /api/auth/facebook` y `/facebook/callback`.
- [ ] Parámetro `state` aleatorio, guardado en la base de datos y validado en el callback.
- [ ] Alcances mínimos: Google `openid email profile`; Facebook `email public_profile`.
- [ ] Errores claros si la persona cancela o el proveedor no entrega correo.
- [ ] **Una cuenta por correo:** si ya existe, se vincula la identidad; si no estaba verificada, se anula su contraseña.
- [ ] Redirección a `APP_REDIRECT_URL` con un **código de un solo uso** (vence en 5 min). El JWT nunca viaja en la URL.
- [ ] `POST /api/auth/oauth/token` (código → JWT; 401 si es inválido, usado o vencido).
- [ ] `GET /api/auth/oauth/resultado` para probar desde el navegador.

**3.3 Sesión**

- [ ] Los tres métodos entregan el **mismo tipo de JWT** (id de cuenta, correo, vencimiento), HS256, duración configurable por variable de entorno.
- [ ] `GET /api/auth/perfil` (token): datos de la cuenta sin información sensible.

### Fase 4 — `srv-reportes` (puerto 3002)

- [ ] Endpoint `GET /api/reportes/personas` protegido con token.
- [ ] Cliente HTTP hacia gestión por HTTPS, reenviando el token del usuario, con URL en variable de entorno y tiempos de espera suficientes (el plan gratuito de Render tarda cerca de un minuto en despertar).
- [ ] Elegir el paquete de PDF (por ejemplo `pdfkit` o `pdfmake`), instalarlo con `npm install` y declararlo en `dependencies`.
- [ ] Contenido del PDF:
  - [ ] Título, fecha y hora de generación, correo de quien lo pidió y total de personas.
  - [ ] Cada persona activa: nombre completo, fecha de nacimiento, edad, ciudad.
  - [ ] Sus teléfonos (número, tipo, si está activo) y perfiles (red y dirección).
  - [ ] “Sin registros” cuando no hay teléfonos o perfiles.
  - [ ] Paginación “Página X de Y”, tildes y eñes correctas, sin texto cortado ni superpuesto.
- [ ] Encabezados `Content-Type: application/pdf` y `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`.
- [ ] 401 sin token; 502 o 503 en JSON si gestión no responde (nunca un PDF incompleto).
- [ ] PDF que indique “no hay personas” cuando corresponda.
- [ ] Enviar el PDF directamente, sin guardarlo en disco.

### Fase 5 — Calidad transversal (se aplica dentro de las fases 2 a 4)

**Patrones de diseño (mínimo 3 distintos, implementados por mí y usados en el flujo real)**

| Patrón | Servicio | Uso propuesto |
| --- | --- | --- |
| Strategy | Autenticación | Una estrategia por método de ingreso (correo, Google, Facebook) |
| Adapter | Autenticación | Convertir los perfiles de Google y Facebook a un formato común |
| Repository | Gestión y autenticación | Aislar el SQL de los services |
| Facade | Reportes | `generarReporte()` que consulta, organiza y dibuja el PDF |
| Observer | Autenticación | Evento “cuenta registrada” que dispara el correo |
| Singleton | Todos | Pool de conexiones o logger compartido |

Con seis candidatos hay margen para cumplir el mínimo de tres aunque alguno no encaje bien. No cuentan `app.use` de Express, las estrategias de Passport ni el código de las clases 10 y 11 copiado sin cambios.

**Validación (400 indicando el campo que falla)**

- [ ] Correo con formato válido, sin espacios y en minúsculas.
- [ ] Contraseña de mínimo 8 caracteres con mayúscula, minúscula y número.
- [ ] Textos obligatorios y sin superar el tamaño de la columna.
- [ ] Fecha de nacimiento real y no futura.
- [ ] Teléfono de 7 a 15 dígitos (admite `+` inicial) y tipo dentro de la lista.
- [ ] URLs que empiezan por `http://` o `https://`.
- [ ] Identificadores enteros positivos.
- [ ] Edad, estado de la persona y verificación de la cuenta nunca se toman del cliente.

**Encapsulamiento**

- [ ] Clases con campos privados `#` y getters/setters que validan.
- [ ] Respuestas sin contraseñas, hashes, códigos de verificación ni secretos.
- [ ] Controladores sin SQL; modelos sin `req` ni `res`.

**Gestión de errores**

- [ ] `try/catch` en base de datos, envío de correo, proveedores OAuth, llamadas entre servicios y generación del PDF.
- [ ] Manejador de errores central por servicio (200/201, 400, 401, 403, 404, 409, 500, 502/503).
- [ ] El cliente nunca recibe trazas, SQL ni datos internos; el detalle se registra en el servidor.
- [ ] Un error en una petición no detiene el servicio.

### Fase 6 — Despliegue

- [ ] Un servicio independiente por rama, con su propia URL pública HTTPS.
  - **Render:** un *Web Service* por microservicio, rama del servicio, build `npm install`, arranque `npm start`.
  - **Vercel:** un proyecto por microservicio, con la rama del servicio en *Branch Tracking* y entrega del **dominio de producción**.
- [ ] Variables de entorno configuradas en el panel de la plataforma, con credenciales propias.
- [ ] `PORT` tomado del entorno; `GET /` responde que el servicio está activo.
- [ ] Estado de OAuth, códigos de un solo uso e intentos de verificación guardados en la base de datos (no en memoria).
- [ ] Redirect URIs de Google y Facebook actualizados con las URLs públicas.
- [ ] `APP_REDIRECT_URL` apuntando a `/api/auth/oauth/resultado` en la entrega, y al enlace profundo de la app (por ejemplo `miapp://auth`) para la revisión.
- [ ] Probar que el correo de verificación llega a una **bandeja real** de un correo externo.
- [ ] Probar el flujo completo: registro → verificación → login → gestión → reporte PDF.

### Fase 7 — Documentación y entrega

- [ ] README en `main` con la tabla de endpoints, instrucciones por servicio y URLs desplegadas.
- [ ] Tabla de patrones: patrón, servicio y archivo, problema que resuelve y justificación.
- [ ] README de `srv-reportes` indicando el paquete elegido y su comando de instalación.
- [ ] Colección de Postman con variables para las direcciones y el token.
- [ ] Scripts SQL y evidencias (capturas, PDF de ejemplo) en `main`.
- [ ] `.env.example` en cada rama de servicio, sin secretos reales.
- [ ] Verificar que no hay credenciales en el código ni en el historial de Git.

---

## 6. Riesgos y cómo atenderlos

| Riesgo | Probabilidad | Mitigación |
| --- | --- | --- |
| Servicio gratuito de Render suspendido (~1 min para despertar) | Alta | Tiempos de espera amplios entre servicios; abrir los tres servicios antes de la revisión |
| Cuota de EmailJS agotada (200 envíos/mes) | Media | Evitar pruebas masivas; usar pocas cuentas de prueba |
| Consultas colgadas en Vercel con `postgres` | Media | Usar modo *transaction* con `prepare: false`; si persiste, cambiar a `pg` |
| Supabase pausa el proyecto por inactividad | Media | Hacer una consulta antes de la revisión |
| Facebook Login exige modo desarrollo/roles de prueba | Media | Agregar cuentas de prueba en Meta for Developers desde la Fase 0 |
| `puppeteer` complica el despliegue | Baja | Preferir `pdfkit` o `pdfmake` |
| Diferencias MySQL → PostgreSQL (mayúsculas, códigos de error) | Media | Revisar scripts, alias y lectura de filas; probar cada endpoint |
| Retraso en un servicio bloquea a los demás | Media | Token de prueba con el mismo `JWT_SECRET` para avanzar en paralelo |

## 7. Criterios de aceptación (lista final)

- [ ] Los tres servicios están desplegados, con URL HTTPS propia y `GET /` activo.
- [ ] El login funciona con correo verificado, con Google y con Facebook, y entrega el mismo tipo de JWT.
- [ ] El JWT nunca aparece en una URL.
- [ ] El CRUD de personas, teléfonos, redes y perfiles cumple todas las reglas de negocio.
- [ ] El PDF se descarga con el nombre correcto, contenido completo, paginación y caracteres especiales bien.
- [ ] Todos los errores usan `{ "error": "...", "detalles": [] }` y los códigos HTTP correctos.
- [ ] Hay al menos 3 patrones propios, documentados en el README.
- [ ] Ningún secreto está en el repositorio.
- [ ] README y colección de Postman están en `main`.

## 8. Preguntas pendientes para el instructor

1. ¿La base de datos es PostgreSQL en Supabase (como dice el documento) o MySQL?
2. ¿Cuáles son las fechas de entrega y de la revisión en clase?
3. ¿El trabajo es individual o en grupo?
4. ¿Se prefiere Vercel, Render o una combinación para el despliegue?