# srv-autenticacion

Microservicio de registro, verificacion de correo, login y perfil.

## Desarrollo

1. Copiar el archivo .env.example como .env.
2. Configurar DATABASE_URL y JWT_SECRET.
3. Configurar las variables EMAILJS para enviar verificaciones.
4. Para OAuth móvil, usar APP_REDIRECT_URL=mobilepersonal://auth.
5. Ejecutar npm run dev.

El codigo de verificacion vence en 15 minutos, se guarda como hash y permite
un maximo de cinco intentos.

