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

El inicio de sesión con Google y Facebook vuelve a la aplicación mediante el
enlace mobilepersonal://auth. Para probar ese retorno OAuth se necesita una
build de desarrollo o una aplicación instalada; Expo Go puede ejecutar el
login normal, pero no siempre registra esquemas personalizados.

