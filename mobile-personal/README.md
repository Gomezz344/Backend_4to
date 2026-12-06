# Mobile Personal

Aplicación React Native con Expo para consumir el backend de gestión de
personal.

## Ejecutar

    cd mobile-personal
    npm install
    npx expo start

Luego escanear el código QR con Expo Go. También se puede usar:

    npm run android

## Pantallas actuales

- Inicio de sesión con el servicio de autenticación.
- Pantalla principal.
- Listado de personas.
- Formulario para crear personas.

Las URLs del backend están en src/config/api.js.

El inicio de sesión con Google y Facebook vuelve a la página web mediante
WEB_REDIRECT_URL. Para probarlo localmente, usa http://localhost:8081.

## Despliegue web

En Vercel usa mobile-personal como Root Directory, npm run build como Build
Command y dist como Output Directory. Después de obtener la URL pública,
configúrala en Render como WEB_REDIRECT_URL.

