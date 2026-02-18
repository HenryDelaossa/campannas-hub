# Levantar el proyecto localmente con Docker

## Requisitos

- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/) (incluido en Docker Desktop)

## Pasos

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd proyecto-centro-de-campannas

# 2. Crear el archivo de variables de entorno
cp .env.example .env
# Edita .env si quieres cambiar credenciales o el JWT_SECRET

# 3. Construir las imágenes y levantar los servicios
docker compose up --build

# Para correr en segundo plano:
docker compose up --build -d
```

La primera vez tarda más porque descarga las imágenes base y compila el código.

## Servicios expuestos

| Servicio   | URL local                  |
|------------|---------------------------|
| Frontend   | http://localhost:3000      |
| API REST   | http://localhost:3001/api  |
| PostgreSQL  | localhost:5432             |

> El frontend también hace proxy de `/api/*` hacia el backend internamente,
> por lo que no necesitas configurar nada extra en el navegador.

## Migraciones

Las migraciones de base de datos se ejecutan automáticamente al iniciar
(servicio `migrations` en el compose). Si necesitas volver a correrlas:

```bash
docker compose run --rm migrations
```

## Detener y limpiar

```bash
# Detener
docker compose down

# Detener y eliminar la base de datos (volumen)
docker compose down -v
```
