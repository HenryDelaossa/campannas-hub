# Centro de Campañas

Plataforma para gestionar campañas de participación. Los usuarios pueden explorar campañas activas, aplicar a ellas y gestionar sus aplicaciones. Los administradores pueden crear y configurar campañas con formularios personalizados.

---

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite 7 + Tailwind v4 |
| Backend | NestJS 11 + TypeORM |
| Base de datos | PostgreSQL 16 |
| Servidor web | nginx (reverse proxy + SPA) |
| Contenedores | Docker + Docker Compose |

---

## Arquitectura

```
Browser → nginx (:4000)
           ├── /* → sirve el frontend (React SPA)
           └── /api/* → proxy → API NestJS (:3001)
                                    └── PostgreSQL (:5432)
```

El frontend nunca llama directamente a la API — todo pasa por el proxy de nginx, lo que evita problemas de CORS y hace que la URL sea siempre la misma independientemente del puerto.

---

## Levantar con Docker

```bash
# 1. Copiar variables de entorno
cp .env.example .env

# 2. Construir e iniciar todos los servicios
docker compose up --build
```

Esto levanta 5 servicios en orden: base de datos → migraciones → seed → API → frontend.

**URLs disponibles:**
- Frontend: `http://localhost:4000`
- API (directo): `http://localhost:3001`

**Credenciales de administrador por defecto:**
- Email: `admin@campaign.com`
- Contraseña: `Admin123!`

---

## Variables de entorno

Copiar `.env.example` a `.env` y ajustar según necesidad:

| Variable | Descripción | Default |
|---|---|---|
| `FRONTEND_PORT` | Puerto del frontend en el host | `4000` |
| `API_PORT` | Puerto de la API en el host | `3001` |
| `DB_PORT_HOST` | Puerto de PostgreSQL en el host | `5432` |
| `JWT_SECRET` | Secreto para firmar tokens JWT | — |
| `DB_SSL` | Activar SSL en la conexión a BD | `false` |

---

## Estructura del proyecto

```
proyecto-centro-de-campannas/
├── docker-compose.yml       # Orquestación de servicios
├── init-db.sql              # Extensiones iniciales de PostgreSQL
├── .env.example             # Variables de entorno documentadas
│
├── campaign-api-rest/       # Backend NestJS
│   ├── src/
│   │   ├── auth/            # Autenticación JWT + roles
│   │   ├── campaigns/       # CRUD de campañas
│   │   ├── applications/    # Aplicaciones de usuarios
│   │   ├── form-templates/  # Plantillas de formularios reutilizables
│   │   └── entities/        # Entidades TypeORM
│   └── scripts/seed.ts      # Crea el usuario admin inicial
│
└── campaign-participati/    # Frontend React
    └── src/
        ├── features/        # Módulos por dominio (campaigns, auth, admin…)
        └── shared/          # Componentes, hooks y utilidades compartidas
```

---

## Desarrollo local (sin Docker)

**Backend:**
```bash
cd campaign-api-rest
npm install
npm run start:dev
```

**Frontend:**
```bash
cd campaign-participati
npm install
npm run dev
```

Requiere una instancia de PostgreSQL corriendo localmente. Configurar las variables de entorno en `campaign-api-rest/.env`.
