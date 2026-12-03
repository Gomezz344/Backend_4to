# Base de datos

La base de datos objetivo es PostgreSQL en Supabase. Los scripts no crean ni
usan tablas en `public`:

1. `001_schemas.sql`
2. `002_personal_management.sql`
3. `003_authentication.sql`

Ejecutarlos en ese orden desde el SQL Editor de Supabase. Antes de ejecutarlos
en un proyecto compartido, hacer una copia o usar una migración revisada.

La aplicación deberá usar el pooler de Supabase con SSL. La cadena de conexión
no se guarda en el repositorio; se configura mediante `DATABASE_URL`.

