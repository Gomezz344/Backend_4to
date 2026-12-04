# srv-reportes

Genera el reporte PDF de las personas activas consultando srv-gestion.

## Desarrollo

1. Copiar el archivo .env.example como .env.
2. Usar el mismo JWT_SECRET y JWT_ISSUER de los otros servicios.
3. Configurar GESTION_URL con la URL de srv-gestion.
4. Ejecutar npm run dev.

El PDF se genera con pdfkit y se envia directamente en la respuesta, sin
guardarse en disco.

