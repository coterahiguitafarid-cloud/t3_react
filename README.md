# Motora - Full Stack (React + Express + Neon)

Catalogo de motos con autenticacion, favoritos, cotizaciones y contacto.
Frontend en React/Vite (MUI) y backend en Node.js/Express con PostgreSQL (Neon).

```
t3_react/
├─ frontend/                 # React 19 + Vite + MUI (desplegado en Vercel)
│  ├─ src/
│  │  ├─ auth/               # AuthContext (JWT en localStorage)
│  │  ├─ components/         # Navbar, ProtectedRoute, AuthRole...
│  │  ├─ features/motorcycles# Tarjeta de moto reutilizable
│  │  ├─ pages/              # Landing, Models, Dashboard, Contact...
│  │  └─ shared/api.js       # Cliente central de la API
│  └─ vercel.json            # Rewrite SPA + proxy /api -> backend
├─ backend/                  # Node.js + Express
│  ├─ src/
│  │  ├─ config.js           # Variables de entorno
│  │  ├─ db.js               # Pool de PostgreSQL (SSL para Neon)
│  │  ├─ app.js              # Express, CORS, rutas, errores
│  │  ├─ server.js           # Arranque del servidor
│  │  ├─ controllers/        # Logica de negocio
│  │  ├─ middleware/         # Auth JWT, errores, rate limit
│  │  ├─ routes/             # Definicion de endpoints
│  │  ├─ schemas.js          # Validaciones con Zod
│  │  └─ utils/              # Slug, JWT, helpers
│  ├─ db/schema.sql          # Tablas, enums, indices y triggers
│  ├─ db/seed.sql            # 20 motos, 10 marcas, 6 categorias
│  └─ scripts/db-init.js     # Ejecuta schema/seed
└─ render.yaml               # Despliegue del backend en Render
```

## Por que Node.js/Express y no FastAPI

- El proyecto ya es **JavaScript** (React + Vite). Un solo lenguaje evita
  mantener dos toolchains y dos formas de validar.
- Express es pequeño, muy documentado y encaja con el despliegue gratuito de
  **Render/Railway** (proceso Node normal, sin contenedores).
- El driver `pg` soporta **Neon** directamente con `DATABASE_URL` + SSL, sin
  adaptadores extra.
- FastAPI obligaria a instalar Python, un entorno virtual y un runtime mas en
  el hosting; no aporta ventaja aqui.

---

## 1. Puesta en marcha en local

### Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edita .env y pega tu DATABASE_URL de Neon
npm run db:init             # crea tablas e indices
npm run db:seed             # inserta datos de prueba
npm run dev                 # http://localhost:4000
```

Prueba rapida:

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/motorcycles
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # VITE_API_URL=/api
npm run dev                 # http://localhost:5173
```

En desarrollo, Vite reenvia `/api/*` a `http://localhost:4000` (ver
`frontend/vite.config.js`), asi que no hay problemas de CORS.

**Credenciales de prueba** (creadas por el seed):

- Admin: `admin@motora.com` / `Admin123!`
- Los usuarios nuevos se registran desde `/signup`.

> Cambia esa contrasena (o borra el usuario) antes de publicar.

---

## 2. Crear la base de datos en Neon (paso a paso)

1. Entra en <https://neon.tech> y crea una cuenta.
2. **New Project** → elige nombre (ej. `motora`) y region cercana.
3. En **Dashboard → Connection Details** copia la cadena **Pooled connection**:
   ```
   postgresql://usuario:password@ep-xxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
4. Pega esa URL en `backend/.env` como `DATABASE_URL`.
   - Si tu password tiene caracteres especiales (`@`, `#`, `:`), codificalos
     (`@` → `%40`) o usa el boton "Copy" de Neon.
5. Ejecuta el esquema y el seed **desde tu maquina**:
   ```bash
   cd backend
   npm run db:init
   npm run db:seed
   ```
   Alternativa sin Node: abre **SQL Editor** en Neon y pega el contenido de
   `backend/db/schema.sql` y despues `backend/db/seed.sql`.

Ambos scripts son idempotentes: puedes volver a ejecutarlos sin duplicar datos.

### Sobre SSL

`src/db.js` activa SSL automaticamente cuando `DATABASE_URL` **no** apunta a
`localhost`. Si necesitas forzarlo o desactivarlo:

```env
DB_SSL=true    # obligatorio en Neon
DB_SSL=false   # solo PostgreSQL local
```

---

## 3. Endpoints de la API

Base: `http://localhost:4000/api`

| Metodo | Ruta | Acceso | Descripcion |
| --- | --- | --- | --- |
| GET | `/health` | publico | Estado del servicio |
| GET | `/motorcycles` | publico | Listado con filtros y paginacion |
| GET | `/motorcycles/:idOrSlug` | publico | Detalle tecnico |
| POST | `/motorcycles` | admin | Crear moto |
| PATCH | `/motorcycles/:id` | admin | Actualizar moto |
| DELETE | `/motorcycles/:id` | admin | Eliminar moto |
| GET | `/brands` | publico | Marcas + numero de motos |
| POST/PUT/DELETE | `/brands/:id` | admin | CRUD de marcas |
| GET | `/categories` | publico | Categorias + numero de motos |
| POST/PUT/DELETE | `/categories/:id` | admin | CRUD de categorias |
| POST | `/auth/signup` | publico | Registro (devuelve JWT) |
| POST | `/auth/login` | publico | Login (devuelve JWT) |
| GET/PATCH | `/auth/me` | usuario | Perfil |
| GET | `/favorites` | usuario | Motos guardadas |
| POST/DELETE | `/favorites/:motoId` | usuario | Guardar / quitar |
| POST | `/quotes` | publico | Solicitar cotizacion |
| GET | `/quotes` | usuario/admin | Usuario ve las suyas; admin todas |
| PATCH | `/quotes/:id/status` | admin | Cambiar estado |
| POST | `/contact` | publico | Formulario de contacto |
| GET | `/contact` | admin | Mensajes recibidos |

Filtros de `GET /motorcycles`:

```
?brand=honda&category=deportivas&status=disponible
&search=fireblade&yearFrom=2024&priceTo=25000
&featured=true&sort=price_asc&page=1&limit=9
```

Ejemplo de respuesta:

```json
{
  "data": [
    {
      "id": "uuid",
      "slug": "honda-cbr1000rr-r-fireblade",
      "name": "CBR1000RR-R Fireblade",
      "brand": { "id": 1, "name": "Honda", "slug": "honda" },
      "category": { "id": 1, "name": "Deportivas", "slug": "deportivas" },
      "year": 2025,
      "price": 24990,
      "engineCc": 1000,
      "powerHp": 217,
      "status": "disponible",
      "isFavorite": false
    }
  ],
  "pagination": { "total": 20, "page": 1, "limit": 9, "totalPages": 3 }
}
```

### Autenticacion

Las rutas privadas esperan:

```
Authorization: Bearer <token>
```

El token se obtiene en `signup`/`login` y se guarda en `localStorage` bajo
`motora_token`. El frontend ya lo adjunta solo (`frontend/src/shared/api.js`).

---

## 4. Desplegar el backend (Render o Railway)

El backend es un servidor Node normal (no serverless), por eso no se despliega
dentro de Vercel. Dos opciones gratuitas:

### Render (recomendado)

1. Sube el repo a GitHub.
2. Render → **New → Blueprint** y selecciona el repo (usa `render.yaml`).
   O crea un **Web Service** con:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
3. En **Environment** define:
   - `DATABASE_URL` = cadena de Neon
   - `JWT_SECRET` = secreto largo (`openssl rand -hex 32`)
   - `CORS_ORIGIN` = `https://tu-proyecto.vercel.app`
   - `NODE_ENV` = `production`
4. Health check: `/api/health`. Copia la URL publica, ej.
   `https://motora-api.onrender.com`.

### Railway

1. Railway → **New Project → Deploy from GitHub**.
2. Define las mismas variables.
3. Usa `backend/railway.json` (ya incluido) o configura `npm start` y
   healthcheck `/api/health`.

---

## 5. Conectar el frontend en Vercel

Tienes dos caminos; elige uno.

### Opcion A - Proxy de Vercel (sin CORS, recomendada)

En `frontend/vercel.json` reemplaza la URL del rewrite:

```json
{ "source": "/api/(.*)", "destination": "https://motora-api.onrender.com/api/$1" }
```

En Vercel deja `VITE_API_URL=/api` (o sin definir). El navegador llama a
`https://tu-proyecto.vercel.app/api/...` y Vercel lo reenvia al backend.
Las rutas del SPA siguen funcionando por el segundo rewrite.

### Opcion B - Llamada directa al backend

En Vercel → **Settings → Environment Variables**:

```
VITE_API_URL=https://motora-api.onrender.com/api
```

Y en el backend configura `CORS_ORIGIN=https://tu-proyecto.vercel.app`
(puedes poner varios separados por coma). Vuelve a desplegar el frontend
despues de cambiar variables (Vite las incrusta en el build).

> Importante: `vercel.json` no guarda secretos. `DATABASE_URL` y `JWT_SECRET`
> viven solo en el backend.

---

## 6. Variables de entorno

### Backend (`backend/.env`)

| Variable | Ejemplo | Notas |
| --- | --- | --- |
| `PORT` | `4000` | Render lo inyecta solo |
| `NODE_ENV` | `development` / `production` | |
| `DATABASE_URL` | `postgresql://...neon.tech/neondb?sslmode=require` | Neon |
| `DB_SSL` | `true` | Opcional; se autodetecta |
| `JWT_SECRET` | secreto largo | **cambialo** |
| `JWT_EXPIRES_IN` | `7d` | Duracion del token |
| `CORS_ORIGIN` | `http://localhost:5173,https://x.vercel.app` | `*` en dev |

### Frontend (`frontend/.env.local`)

| Variable | Ejemplo | Notas |
| --- | --- | --- |
| `VITE_API_URL` | `/api` o `https://api.../api` | URL base del backend |

---

## 7. Que cambio en el frontend

- `src/shared/api.js`: cliente unico (fetch + JWT + errores).
- `src/auth/AuthContext.jsx`: ahora usa la API real (antes `localStorage`).
- `src/pages/Models.jsx`: catalogo real con busqueda, filtros, paginacion,
  favoritos, detalle tecnico y formulario de cotizacion.
- `src/pages/Dashboard.jsx`: perfil real y lista de favoritos.
- `src/pages/Contact.jsx`: envia el mensaje a la API.
- `src/components/ProtectedRoute.jsx`: espera a validar el token.
- `vite.config.js`: proxy `/api` en desarrollo.
- `vercel.json`: proxy `/api` en produccion + fallback SPA.

## 8. Validaciones y errores

- Todas las entradas pasan por **Zod** (`src/schemas.js`).
- Los errores siempre son JSON: `{ "error": "...", "details": [...] }`.
- Codigos usados: `400` datos invalidos, `401` sin sesion, `403` sin permisos,
  `404` no encontrado, `409` duplicado, `422` validacion, `429` rate limit.
- Rate limit basico en `/auth`, `/quotes` y `/contact`.
