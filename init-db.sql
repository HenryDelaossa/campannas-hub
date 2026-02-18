-- Este script se ejecuta automáticamente cuando el contenedor de Postgres
-- se inicializa por primera vez (directorio docker-entrypoint-initdb.d).
-- Habilita la extensión uuid-ossp necesaria para uuid_generate_v4()
-- que usan las migraciones de TypeORM.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
