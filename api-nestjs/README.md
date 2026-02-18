# Campaign API Rest - Backend

API REST para el sistema de gestión de campañas y postulaciones.

## Tecnologías

- **Framework**: NestJS
- **Base de Datos**: PostgreSQL (Supabase)
- **ORM**: TypeORM
- **Autenticación**: JWT + Passport
- **Validación**: class-validator

## Configuración Inicial

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

Edita el archivo `.env` con tus credenciales de Supabase:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration (Supabase PostgreSQL)
DB_HOST=db.your-project.supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your-password
DB_NAME=postgres
DB_SCHEMA=public

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### 3. Generar y Ejecutar Migraciones

```bash
# Generar migración inicial
npm run migration:generate -- src/migrations/InitialSchema

# Ejecutar migraciones
npm run migration:run
```

### 4. Iniciar el Servidor

```bash
# Modo desarrollo
npm run start:dev

# Modo producción
npm run build
npm run start:prod
```

El servidor estará disponible en `http://localhost:3001/api`

## Scripts Disponibles

- `npm run start:dev` - Iniciar en modo desarrollo con hot-reload
- `npm run build` - Compilar proyecto
- `npm run start:prod` - Iniciar en modo producción
- `npm run migration:generate -- <nombre>` - Generar nueva migración
- `npm run migration:run` - Ejecutar migraciones pendientes
- `npm run migration:revert` - Revertir última migración
- `npm run typeorm` - Ejecutar comandos de TypeORM

## Endpoints de la API

### Autenticación (`/api/auth`)

- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener usuario actual (requiere autenticación)

### Campañas (`/api/campaigns`)

- `GET /api/campaigns` - Listar campañas (con filtros: status, enabled, page, limit)
- `GET /api/campaigns/:id` - Obtener campaña por ID
- `POST /api/campaigns` - Crear campaña (requiere role admin)
- `PATCH /api/campaigns/:id` - Actualizar campaña (requiere role admin)
- `DELETE /api/campaigns/:id` - Eliminar campaña (requiere role admin)
- `GET /api/campaigns/:id/participants` - Listar participantes de campaña (requiere role admin)

### Postulaciones (`/api/applications`)

- `GET /api/applications` - Listar postulaciones (admin: todas, user: solo propias)
- `GET /api/applications/me` - Listar mis postulaciones
- `POST /api/applications` - Crear postulación
- `GET /api/applications/campaign/:campaignId` - Listar postulaciones por campaña (requiere role admin)

## Modelo de Datos

### User
- Información del usuario
- Roles: `user`, `admin`
- Autenticación y sesiones

### Campaign
- Información de la campaña
- Fechas de inicio y fin
- Límite de participantes
- Campos del formulario

### Application
- Postulación de usuario a campaña
- Datos del formulario completado
- Relación única: un usuario solo puede postular una vez por campaña

### Session
- Tokens de autenticación JWT
- Control de sesiones activas

### FormTemplate
- Plantillas de formularios reutilizables
- Campos personalizables

## Seguridad

- Autenticación basada en JWT
- Passwords hasheados con bcrypt
- Validación de datos con class-validator
- Guards de autorización por roles
- CORS configurado para el frontend

## Estructura del Proyecto

```
src/
├── entities/          # Entidades TypeORM
├── auth/             # Módulo de autenticación
│   ├── decorators/   # Decoradores personalizados
│   ├── dto/          # DTOs de auth
│   ├── guards/       # Guards de autenticación
│   ├── strategies/   # Estrategias Passport
│   └── interfaces/   # Interfaces
├── campaigns/        # Módulo de campañas
│   └── dto/         # DTOs de campaigns
├── migrations/       # Migraciones TypeORM
└── data-source.ts   # Configuración TypeORM
```

## Próximos Pasos

1. Implementar módulo de form-templates
2. Agregar módulo de usuarios (admin)
3. Implementar tests unitarios y e2e
4. Configurar CI/CD
5. Implementar rate limiting
6. Agregar documentación con Swagger
