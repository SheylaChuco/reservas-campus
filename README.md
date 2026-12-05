# Reservas de espacios del campus

Sistema para reservar espacios del campus (aulas, laboratorios, auditorios, salas de reuniones y canchas). Los estudiantes piden una reserva, el encargado del espacio la aprueba o la rechaza, y el administrador gestiona usuarios, espacios y reportes.

Proyecto final del curso **Desarrollo de Aplicaciones Web Avanzado** (Tecsup).

Este repositorio tiene el backend (API REST). El frontend en Next.js está en desarrollo.

## Tecnologías

- Node.js y Express
- Prisma (ORM)
- PostgreSQL en Supabase
- JWT para la autenticación
- bcrypt para guardar las contraseñas

Despliegue previsto:

- API: Render
- Frontend: Vercel
- Base de datos: Supabase

## Arquitectura

El backend está organizado en capas. Cada petición pasa por este orden:

```
routes -> controllers -> services -> repositories -> base de datos
```

- **routes**: definen las URLs y los middlewares de cada una (token y roles).
- **controllers**: reciben la petición, llaman al servicio y responden con el código HTTP.
- **services**: tienen las reglas de negocio y las validaciones.
- **repositories**: solo hacen consultas a la base con Prisma.
- **middlewares**: verifican el token (`verificarToken`), el rol (`permitirRoles`) y manejan los errores (`errorHandler`).
- **utils**: funciones de apoyo (errores, paginación, fechas, validaciones).

```
backend/src/
├── app.js                 # configura Express, CORS y monta las rutas
├── server.js              # levanta el servidor
├── config/
│   ├── env.js             # lee las variables de entorno
│   └── prisma.js          # cliente de Prisma
├── routes/
│   ├── auth.routes.js
│   ├── categorias.routes.js
│   ├── espacios.routes.js
│   ├── reservas.routes.js
│   ├── usuarios.routes.js
│   ├── notificaciones.routes.js
│   └── reportes.routes.js
├── controllers/           # un controlador por módulo
├── services/              # auth, categoria, espacio, reserva, usuario, notificacion, reporte
├── repositories/          # usuario, rol, categoria, espacio, reserva, notificacion, reporte, transaccion
├── middlewares/
│   ├── verificarToken.js
│   ├── permitirRoles.js
│   └── errorHandler.js
└── utils/
    ├── AppError.js
    ├── asyncHandler.js
    ├── fechas.js
    ├── paginacion.js
    ├── usuarios.js
    └── validaciones.js
```

## Modelo entidad-relación

Generado a partir de `backend/prisma/schema.prisma`.

```mermaid
erDiagram
    roles {
        int id PK
        string nombre UK "ESTUDIANTE, ENCARGADO, ADMIN"
    }

    usuarios {
        int id PK
        string nombre
        string correo UK
        string password "hash bcrypt"
        int rol_id FK
        boolean activo
        int intentos_fallidos
        datetime bloqueado_hasta "opcional"
        datetime creado_en
    }

    categorias_espacio {
        int id PK
        string nombre UK
    }

    espacios {
        int id PK
        string nombre
        int categoria_id FK
        int encargado_id FK
        int capacidad
        string ubicacion
        string descripcion "opcional"
        boolean activo
    }

    reservas {
        int id PK
        int usuario_id FK
        int espacio_id FK
        int revisado_por_id FK "opcional"
        date fecha
        time hora_inicio
        time hora_fin
        string motivo
        string estado "PENDIENTE, APROBADA, RECHAZADA, CANCELADA"
        string motivo_rechazo "opcional"
        datetime creado_en
        datetime actualizado_en
    }

    notificaciones {
        int id PK
        int usuario_id FK
        int reserva_id FK "opcional"
        string mensaje
        boolean leida
        datetime creado_en
    }

    roles ||--o{ usuarios : "tiene"
    usuarios ||--o{ espacios : "encarga"
    categorias_espacio ||--o{ espacios : "agrupa"
    usuarios ||--o{ reservas : "solicita"
    usuarios |o--o{ reservas : "revisa"
    espacios ||--o{ reservas : "recibe"
    usuarios ||--o{ notificaciones : "recibe"
    reservas |o--o{ notificaciones : "genera"
```

| Tabla | Para qué sirve |
|---|---|
| `roles` | Los tres roles del sistema: ESTUDIANTE, ENCARGADO y ADMIN. |
| `usuarios` | Cuentas de acceso. Guarda el rol, si está activo y los datos del bloqueo por intentos fallidos. |
| `categorias_espacio` | Tipos de espacio (Aula, Laboratorio, Auditorio, etc.). |
| `espacios` | Los espacios que se pueden reservar. Cada uno tiene una categoría y un encargado. |
| `reservas` | Solicitudes de reserva. Guarda quién la pidió (`usuario_id`), quién la revisó (`revisado_por_id`), el horario y el estado. Tiene un índice por (`espacio_id`, `fecha`, `estado`). |
| `notificaciones` | Avisos para los usuarios, por ejemplo cuando se aprueba o rechaza una reserva. |

## Roles y permisos

Sin sesión solo se puede registrar (`POST /api/auth/register`) e iniciar sesión (`POST /api/auth/login`). El registro siempre crea usuarios con rol ESTUDIANTE.

| Rol | Qué puede hacer |
|---|---|
| ESTUDIANTE | Ver categorías, espacios y su disponibilidad. Crear reservas. Ver sus reservas. Cancelar sus reservas aprobadas que aún no empiezan. Ver y marcar sus notificaciones. |
| ENCARGADO | Ver categorías, espacios y su disponibilidad. Ver las reservas pendientes de los espacios que encarga. Aprobar o rechazar reservas de sus espacios. Ver reportes solo de sus espacios. Ver y marcar sus notificaciones. |
| ADMIN | Crear y editar categorías. Crear, editar, desactivar y reactivar espacios. Listar y crear usuarios, cambiarles el rol y activarlos o desactivarlos. Ver todas las reservas pendientes (solo lectura, no puede aprobar ni rechazar). Ver reportes de todo el campus. Ver y marcar sus notificaciones. |

El ADMIN y el ENCARGADO no pueden crear reservas.

## Reglas de negocio importantes

**Duración y horario**

Las reglas están en `backend/src/config/reservas.js` y se validan al crear una reserva (400 con un mensaje claro si no se cumplen):

| Regla | Valor |
|---|---|
| Duración mínima | 30 minutos |
| Duración máxima | 2 horas |
| Bloques | Las horas de inicio y fin deben ser múltiplos de 30 minutos (08:00, 08:30, ...). |
| Horario del campus | Se puede empezar desde las 07:00 y terminar hasta las 22:00. |

El frontend usa las mismas constantes en `frontend/src/lib/reglasReserva.js` para armar las opciones de hora; si se cambia una, hay que cambiar la otra.

**Cruce de horarios**

- Solo las reservas **APROBADAS** bloquean un horario. Las PENDIENTE, RECHAZADA y CANCELADA no bloquean.
- Dos reservas del mismo espacio y la misma fecha se cruzan si:
  `nueva.inicio < existente.fin` **y** `nueva.fin > existente.inicio`.
- Si una termina a las 10:00 y otra empieza a las 10:00, no se cruzan.
- Al crear una reserva se revisa el cruce (409 si se cruza con una aprobada).
- Al aprobar, se vuelve a revisar el cruce dentro de una transacción que bloquea el espacio. Así, si se aprueban dos reservas que se cruzan al mismo tiempo, solo una queda aprobada.
- "Hoy" y la hora actual se calculan con la zona horaria `America/Lima`. No se puede reservar en una fecha pasada ni en una hora de hoy que ya pasó.

**Estados de una reserva**

| Cambio | Quién lo hace | Condición |
|---|---|---|
| (nueva) → PENDIENTE | ESTUDIANTE | El espacio existe, está activo y el horario no se cruza con una aprobada. |
| PENDIENTE → APROBADA | ENCARGADO del espacio | Sigue sin cruzarse con otra aprobada. |
| PENDIENTE → RECHAZADA | ENCARGADO del espacio | Debe indicar `motivoRechazo`. |
| APROBADA → CANCELADA | ESTUDIANTE dueño de la reserva | La reserva todavía no empieza. |

Cada cambio crea una notificación: al encargado cuando hay una nueva solicitud o una cancelación, y al estudiante cuando su reserva se aprueba o se rechaza (con el motivo).

**Espacios**

- Los espacios no se borran, se desactivan.
- No se puede desactivar un espacio que tiene reservas PENDIENTE o APROBADA desde hoy en adelante (409).
- Para reactivar un espacio, su encargado debe seguir siendo un ENCARGADO activo; si no, primero se edita el espacio y se le asigna otro (409).
- El encargado de un espacio debe ser un usuario activo con rol ENCARGADO.

**Cuentas**

- Después de 5 intentos fallidos de inicio de sesión, la cuenta se bloquea 15 minutos (429).
- Las contraseñas tienen mínimo 8 caracteres y se guardan con bcrypt. La API nunca devuelve el campo `password`.
- Un usuario desactivado no puede iniciar sesión, y su token deja de funcionar.
- No se puede quitar el rol ADMIN ni desactivar al último administrador activo (409).
- No se puede quitar el rol ENCARGADO a alguien que tiene espacios activos a su cargo; primero hay que reasignar esos espacios (409).

## Endpoints

Todas las rutas empiezan con `/api`. Las que piden un rol necesitan el header `Authorization: Bearer <token>`.

**Salud**

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/health` | Público | Responde `{ ok: true }`. |

**Auth**

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| POST | `/api/auth/register` | Público | Crea una cuenta con rol ESTUDIANTE. Body: `nombre`, `correo`, `password`. |
| POST | `/api/auth/login` | Público | Devuelve `{ token, usuario }`. Body: `correo`, `password`. |
| GET | `/api/auth/me` | Cualquier usuario con sesión | Devuelve el usuario actual con su rol. |

**Categorías**

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/categorias` | Cualquier usuario con sesión | Lista todas las categorías ordenadas por nombre (sin paginar). |
| POST | `/api/categorias` | ADMIN | Crea una categoría. Body: `nombre`. |
| PUT | `/api/categorias/:id` | ADMIN | Cambia el nombre de una categoría. |

**Espacios**

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/espacios` | Cualquier usuario con sesión | Lista paginada. Filtros: `?categoriaId=`, `?activo=true\|false` (por defecto solo activos), `?q=` (nombre). |
| GET | `/api/espacios/:id` | Cualquier usuario con sesión | Detalle de un espacio con su categoría y encargado. |
| GET | `/api/espacios/:id/disponibilidad?fecha=YYYY-MM-DD` | Cualquier usuario con sesión | Horarios ocupados (reservas aprobadas) del espacio en esa fecha. |
| GET | `/api/espacios/:id/calendario?desde=YYYY-MM-DD&hasta=YYYY-MM-DD` | Cualquier usuario con sesión | Reservas aprobadas del espacio en el rango (máximo 62 días), con `id`, `fecha`, `horaInicio`, `horaFin` y `esMia`. Solo el ADMIN y el encargado del espacio reciben además `solicitante` y `motivo`. |
| POST | `/api/espacios` | ADMIN | Crea un espacio. Body: `nombre`, `categoriaId`, `encargadoId`, `capacidad`, `ubicacion`, `descripcion` (opcional). |
| PUT | `/api/espacios/:id` | ADMIN | Edita un espacio (mismos campos que al crear). |
| PATCH | `/api/espacios/:id/desactivar` | ADMIN | Desactiva el espacio si no tiene reservas futuras. |
| PATCH | `/api/espacios/:id/activar` | ADMIN | Vuelve a activar un espacio desactivado (409 si su encargado ya no es un ENCARGADO activo). |

**Usuarios**

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/usuarios` | ADMIN | Lista paginada con el rol y `bloqueadoHasta` (sin `password`). Filtros: `?q=` (nombre o correo), `?rolId=`, `?activo=true\|false`. |
| POST | `/api/usuarios` | ADMIN | Crea un usuario. Body: `nombre`, `correo`, `password`, `rolId`. |
| PATCH | `/api/usuarios/:id/rol` | ADMIN | Cambia el rol. Body: `rolId`. |
| PATCH | `/api/usuarios/:id/estado` | ADMIN | Activa o desactiva. Body: `activo`. Al activar, reinicia los intentos fallidos y el bloqueo. |
| GET | `/api/roles` | ADMIN | Lista de roles `{ id, nombre }`. |

**Reservas**

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| POST | `/api/reservas` | ESTUDIANTE | Crea una reserva PENDIENTE. Body: `espacioId`, `fecha` (YYYY-MM-DD), `horaInicio` y `horaFin` (HH:mm), `motivo`. |
| GET | `/api/reservas/mias` | ESTUDIANTE | Sus reservas, paginadas, más recientes primero. Filtro: `?estado=`. |
| GET | `/api/reservas/pendientes` | ENCARGADO, ADMIN | Reservas pendientes, paginadas, de la más próxima a la más lejana. El ENCARGADO ve solo las de sus espacios; el ADMIN ve todas. |
| PATCH | `/api/reservas/:id/cancelar` | ESTUDIANTE | Cancela una reserva propia que está APROBADA y aún no empieza. |
| PATCH | `/api/reservas/:id/aprobar` | ENCARGADO | Aprueba una reserva PENDIENTE de un espacio que encarga. |
| PATCH | `/api/reservas/:id/rechazar` | ENCARGADO | Rechaza una reserva PENDIENTE de un espacio que encarga. Body: `motivoRechazo`. |

**Notificaciones** (cada usuario solo ve las suyas)

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/notificaciones` | Cualquier usuario con sesión | Lista paginada, más recientes primero, con datos de la reserva. Filtro: `?leida=true\|false`. |
| GET | `/api/notificaciones/no-leidas` | Cualquier usuario con sesión | Devuelve `{ total }` de notificaciones sin leer. |
| PATCH | `/api/notificaciones/:id/leida` | Cualquier usuario con sesión | Marca una notificación propia como leída. |

**Reportes** (el ADMIN ve todo el campus y el ENCARGADO solo sus espacios; solo cuentan reservas APROBADAS, salvo en el reporte por estado)

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/reportes/espacios-mas-usados` | ADMIN, ENCARGADO | Lista de `{ espacioId, nombre, totalReservas, horasReservadas }`. Filtros: `?desde=`, `?hasta=`, `?limit=` (por defecto 5, máximo 20). |
| GET | `/api/reportes/reservas-por-mes` | ADMIN, ENCARGADO | Los 12 meses con `{ mes, nombreMes, total }`. Filtro: `?anio=` (por defecto el año actual). |
| GET | `/api/reportes/reservas-por-estado` | ADMIN, ENCARGADO | `{ PENDIENTE, APROBADA, RECHAZADA, CANCELADA }` con la cantidad de cada una. Filtros: `?desde=`, `?hasta=`. |

**Formato de los listados paginados**

Se usa `?page=` (por defecto 1) y `?limit=` (por defecto 10, máximo 50).

```json
{
  "data": [],
  "page": 1,
  "limit": 10,
  "total": 0,
  "totalPages": 0
}
```

**Formato de los errores**

```json
{ "error": "Mensaje del error" }
```

**Códigos HTTP**

| Código | Cuándo se usa |
|---|---|
| 400 | Datos inválidos o faltantes. |
| 401 | Sin token, token inválido, usuario inactivo o credenciales incorrectas. |
| 403 | El rol no tiene permiso o el recurso es de otro usuario. |
| 404 | El recurso no existe o la ruta no existe. |
| 409 | Conflicto: correo o categoría repetidos, horario cruzado, estado de la reserva no permitido, último ADMIN, etc. |
| 429 | Cuenta bloqueada por intentos fallidos. |

## Cómo correrlo en local

**Requisitos**

- Node.js 20 o más
- Un proyecto en Supabase (o cualquier PostgreSQL)

**Pasos**

```bash
cd backend
npm install
cp .env.example .env          # luego completa los valores
npx prisma migrate dev        # crea las tablas
npx prisma db seed            # crea roles, admin, usuarios demo, categorías y espacios
npm run dev                   # servidor con nodemon
```

Scripts de `backend/package.json`:

| Script | Qué hace |
|---|---|
| `npm run dev` | Levanta el servidor con nodemon (se reinicia al guardar cambios). |
| `npm start` | Levanta el servidor con `node src/server.js` (producción). |
| `npm run build` | `prisma generate && prisma migrate deploy`: genera el cliente de Prisma y aplica las migraciones pendientes. |

El servidor escucha en `0.0.0.0` y en el puerto de la variable `PORT`.

**Despliegue en Render**

El backend está preparado para Render como *Web Service*:

| Campo en Render | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |

- `prisma` está en `dependencies` (no en `devDependencies`) porque Render lo necesita al compilar.
- `package.json` pide Node 20 o más (`"engines": { "node": ">=20" }`).
- Hay que cargar las variables de entorno en el panel de Render, con `NODE_ENV=production`.
- En producción, si falta `JWT_SECRET`, `DATABASE_URL` o `DIRECT_URL`, el servidor no arranca y muestra qué variables faltan.

**Variables de entorno**

| Variable | Para qué sirve |
|---|---|
| `PORT` | Puerto donde corre la API. Render lo asigna solo. |
| `NODE_ENV` | Entorno (`development` o `production`). En `production` se exige que existan `JWT_SECRET`, `DATABASE_URL` y `DIRECT_URL`. |
| `DATABASE_URL` | Conexión a la base que usa la app (en Supabase, la del pooler, puerto 6543). |
| `DIRECT_URL` | Conexión directa que usa Prisma para las migraciones (en Supabase, puerto 5432). |
| `JWT_SECRET` | Clave para firmar los tokens. |
| `JWT_EXPIRES_IN` | Tiempo de vida del token, por ejemplo `8h`. |
| `CORS_ORIGIN` | URLs del frontend que pueden llamar a la API, separadas por coma. Ejemplo: `http://localhost:3002,https://mi-app.vercel.app`. Solo esos orígenes son permitidos. |
| `SEED_ADMIN_EMAIL` | Correo del administrador que crea el seed. |
| `SEED_ADMIN_PASSWORD` | Contraseña del administrador que crea el seed. |
| `SEED_DEMO_PASSWORD` | Contraseña de los usuarios demo. Es opcional; si no está, se usa `SEED_ADMIN_PASSWORD`. |

## Usuarios de demostración

El seed crea estos usuarios:

| Correo | Rol |
|---|---|
| El que pongas en `SEED_ADMIN_EMAIL` | ADMIN |
| `encargado@campus.test` | ENCARGADO (es el encargado de los 5 espacios de ejemplo) |
| `estudiante@campus.test` | ESTUDIANTE |

Las contraseñas no están en el código. La del admin es `SEED_ADMIN_PASSWORD` y la de los usuarios demo es `SEED_DEMO_PASSWORD` (o la del admin si esa variable no existe). El seed se puede correr varias veces sin duplicar datos y no cambia la contraseña de un usuario que ya existe.

**Datos de demostración (opcional):** desde `backend/`, `npm run seed:demo` crea unas 40 reservas de ejemplo (últimos 6 meses y próximos 15 días, con motivo que empieza con `[demo]`) y 3 estudiantes demo más (`estudiante2@campus.test` a `estudiante4@campus.test`, con la contraseña demo) para que los reportes y el calendario tengan datos; no duplica si ya existen. `npm run seed:demo:limpiar` borra solo esas reservas, sus notificaciones y esos estudiantes extra.

## Pruebas

En `backend/scripts/` hay cuatro scripts que prueban la API con `fetch`:

| Script | Qué prueba |
|---|---|
| `probar-auth.js` | Registro, inicio de sesión, bloqueo por intentos fallidos y `/auth/me`. |
| `probar-espacios.js` | Categorías, espacios, disponibilidad, calendario y desactivación. |
| `probar-reservas.js` | Crear, aprobar, rechazar y cancelar reservas, reglas de duración y horario, cruces de horario y notificaciones. |
| `probar-admin.js` | Gestión de usuarios, roles, reactivación de espacios, notificaciones y reportes. |

Para correrlos, deja el servidor encendido en una terminal y en otra ejecuta:

```bash
cd backend
npm run dev                          # terminal 1
node scripts/probar-auth.js          # terminal 2
node scripts/probar-espacios.js
node scripts/probar-reservas.js
node scripts/probar-admin.js
```

Necesitan haber corrido antes el seed. Cada script muestra qué pruebas pasaron y cuáles fallaron.

> **Advertencia:** los scripts crean y borran datos en la base que está configurada en el `.env`. No los corras contra una base con datos reales. Los cuatro borran al final lo que crearon; no tocan al ADMIN ni a los usuarios demo.

## Estado del proyecto

**Hecho**

- Backend completo: autenticación con JWT y bloqueo por intentos, categorías, espacios, reservas con control de cruces, notificaciones, gestión de usuarios y reportes.
- Base de datos en Supabase con migración y seed.
- Scripts de prueba para todos los módulos.
- Backend preparado para Render (script `build`, `engines`, CORS con varios orígenes, validación de variables en producción).

**Pendiente**

- Frontend en Next.js.
- Desplegar la API en Render y el frontend en Vercel.
