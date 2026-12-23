# Gimnasio LinkinCode — Plataforma MERN de Gestión de Gimnasios

Sistema completo para vender a gimnasios: landing pública, portal de socios (rutina, puntos, comunidad) y panel de administración (clientes, carga de puntos, equipo, ganancias).

- **Frontend:** React 18 + Vite + React Router (tema oscuro lima/cian, el mismo del demo).
- **Backend:** Node.js + Express + JWT.
- **Base de datos:** MongoDB (Mongoose).
- **Deploy pensado:** Cloudflare Pages o Vercel (frontend) + Render o DigitalOcean (backend) + MongoDB Atlas (gratis) + Cloudinary (opcional, para fotos).

---

## 1. Estructura del proyecto

```
linkin-gym/
├── demo/
│   └── index.html            # Demo original (HTML estático) — se conserva como referencia visual
├── frontend/                 # React + Vite (se sube a Cloudflare Pages / Vercel)
│   ├── index.html            # HTML principal (fuentes, título)
│   ├── vite.config.js        # Config de Vite: proxy /api → localhost:5000 en desarrollo
│   ├── package.json          # Dependencias del frontend
│   ├── .env.example          # VITE_API_URL (vacío en dev, URL del backend en producción)
│   └── src/
│       ├── main.jsx          # Arranque de React (router + AuthProvider)
│       ├── App.jsx           # Todas las rutas y guards por rol
│       ├── index.css         # Tema completo (colores, componentes, responsive)
│       ├── api/client.js     # Cliente HTTP: agrega el token JWT a cada llamada + helpers (fmtARS, motivos de puntos)
│       ├── context/AuthContext.jsx   # Estado de sesión: login, logout, validación del token
│       ├── components/
│       │   ├── Navbar.jsx            # Menú superior (cambia según socio/admin)
│       │   └── CommunityWall.jsx     # Muro de comunidad (lo usan socio y admin)
│       └── pages/
│           ├── Login.jsx             # Login con 2 botones: "Soy socio" / "Soy admin"
│           ├── Landing.jsx           # Página principal pública (reemplaza al Inicio del demo)
│           ├── socio/
│           │   ├── SocioHome.jsx     # Perfil del socio + rutina interactiva (tachar ejercicios)
│           │   └── SocioPuntos.jsx   # Mis puntos, historial y ranking (también sirve al admin)
│           └── admin/
│               ├── AdminDashboard.jsx    # Ganancias hoy/semana/mes + registro de pagos
│               ├── AdminClientes.jsx     # Alta de socios y estado de cuota (al día / moroso)
│               ├── AdminCargarPuntos.jsx # Buscar socio por DNI y cargar puntos + historial
│               ├── AdminEquipo.jsx       # Empleados: recepción, mantenimiento, entrenadores
│               └── (Ranking y Comunidad del admin reutilizan SocioPuntos y CommunityWall)
└── backend/                  # Node + Express (se sube a Render / DigitalOcean)
    ├── server.js             # Entrada: middlewares, rutas, manejo de errores
    ├── package.json          # Dependencias + scripts (dev, start, seed)
    ├── .env.example          # Variables de entorno (copiar a .env)
    ├── config/db.js          # Conexión a MongoDB
    ├── middleware/auth.js    # requireAuth (JWT) y requireRole (admin/socio)
    ├── models/
    │   ├── User.js               # Socios y admin: DNI, contraseña, plan, puntos, rutina, estado de cuota
    │   ├── Employee.js           # Empleados del gimnasio (recepción/mantenimiento/entrenador)
    │   ├── PointTransaction.js   # Cada movimiento de puntos (motivo, monto, quién lo cargó)
    │   ├── Post.js               # Publicaciones del muro de comunidad
    │   └── Payment.js            # Pagos de socios (base del dashboard de ganancias)
    ├── routes/
    │   ├── auth.routes.js        # POST /login, GET /me
    │   ├── users.routes.js       # CRUD de socios, búsqueda por DNI/nombre, marcar ejercicio
    │   ├── points.routes.js      # Mis puntos, ranking, cargar puntos, historial
    │   ├── posts.routes.js       # Listar/publicar/aplaudir/borrar publicaciones
    │   ├── employees.routes.js   # CRUD de empleados
    │   ├── payments.routes.js    # Registrar pagos (actualiza cuota y suma puntos automáticos)
    │   └── dashboard.routes.js   # Estadísticas: ingresos del día/semana/mes, socios al día/morosos
    └── seed/seed.js          # Datos de prueba: admin, 3 socios, 3 empleados, puntos, pagos, posts
```

### ¿Qué hace cada archivo clave?

| Archivo | Responsabilidad |
|---|---|
| `backend/middleware/auth.js` | Protege las rutas: exige token JWT y rol correcto (admin vs socio). |
| `backend/models/User.js` | El corazón del sistema: cada socio tiene DNI (login), puntos acumulados, rutina semanal, clases anotadas y estado de cuota. |
| `backend/models/Payment.js` | Cada pago registrado en recepción alimenta el dashboard de ganancias. |
| `backend/routes/points.routes.js` | Carga de puntos en tiempo real: recepción ingresa el DNI, el sistema suma y guarda el movimiento. |
| `frontend/src/api/client.js` | Todas las llamadas al backend pasan por acá (llevan el token automáticamente). |
| `frontend/src/App.jsx` | Define quién puede ver cada pantalla (guard por rol). |
| `frontend/src/context/AuthContext.jsx` | Mantiene la sesión (localStorage) y valida el token al abrir la página. |

---

## 2. Instalación local (desarrollo)

**Requisitos:** Node.js 18+ y MongoDB (local o Atlas gratis).

```bash
# 1) Backend
cd backend
cp .env.example .env        # completar MONGO_URI y JWT_SECRET
npm install
npm run seed                # carga datos de prueba
npm run dev                 # http://localhost:5000

# 2) Frontend (en otra terminal)
cd frontend
cp .env.example .env        # en dev se puede dejar VITE_API_URL vacío
npm install
npm run dev                 # http://localhost:5173
```

**Usuarios de prueba (creados por el seed):**

| Rol | DNI | Contraseña |
|---|---|---|
| Admin (dueño/a) | `12345678` | `admin123` |
| Socio | `30123456` | `demo123` |

---

## 3. Despliegue en producción

### Frontend → Cloudflare Pages (gratis)
1. Crear proyecto desde el repositorio.
2. **Root directory:** `frontend`.
3. **Build command:** `npm run build` · **Output:** `dist`.
4. Variable de entorno: `VITE_API_URL = https://tu-api.onrender.com` (la URL del backend).
5. Mantener el subdominio actual: en *Pages → Custom domains* agregar `demogym.linkincode.com.ar` (mismo repositorio, solo cambia la carpeta raíz del build).

### Backend → Render (gratis con límites) o DigitalOcean (recomendado, ~USD 6/mes)
1. Nuevo *Web Service* desde el repositorio, **root directory:** `backend`.
2. **Build:** `npm install` · **Start:** `npm start`.
3. Variables de entorno: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL` (URL del frontend, para CORS).
4. Ejecutar el seed una sola vez: `node seed/seed.js`.

### MongoDB Atlas (gratis M0)
- Crear cluster gratis, usuario de base de datos, y usar la cadena `mongodb+srv://...` en `MONGO_URI`.

### Cloudinary (opcional, gratis)
- Solo si el gimnasio quiere subir fotos (máquinas para la rutina, imágenes de comunidad).
- Plan gratuito: 25 créditos/mes, suficiente para un gimnasio pequeño por bastante tiempo.
- Alternativa sin costo: guardar imágenes en el propio servidor o dejar URLs externas.

---

## 4. Personalización para cada gimnasio (clonar y vender)

1. **Nombre, colores y textos:** todos en `frontend/src/index.css` (variables `--lime`, `--cyan`, `--bg`…) y en `frontend/src/pages/Landing.jsx`.
2. **Logo "LC":** `frontend/src/components/Navbar.jsx` y `Login.jsx` (clase `brand-logo`).
3. **Puntos por pago / motivos:** `backend/routes/payments.routes.js` (los 10 puntos automáticos) y `frontend/src/api/client.js` (`REASONS`).
4. **Datos del seed** (admin, socios y empleados de ejemplo): `backend/seed/seed.js`.

---

## 5. Quitar el sistema de PUNTOS y RANKING (si el cliente no lo quiere)

El sistema de puntos está **aislado** en pocos archivos. Para eliminarlo:

**Backend (no tocar nada si no se quiere — simplemente no usarlo):**
- `backend/models/PointTransaction.js`
- `backend/routes/points.routes.js` (y su línea `app.use("/api/points", ...)` en `server.js`)

**Frontend:**

1. `frontend/src/App.jsx` → borrar las rutas `/socio/puntos` y `/admin/ranking` y la línea `import SocioPuntos ...`.
2. `frontend/src/components/Navbar.jsx` → en `TABS`, quitar `{ to: "/socio/puntos", label: "🏆 Puntos" }` y `{ to: "/admin/cargar-puntos", ... }` y `{ to: "/admin/ranking", ... }`.
3. `frontend/src/pages/socio/SocioHome.jsx` → quitar los `<div className="mini-stat">` de puntos.
4. `frontend/src/pages/admin/AdminDashboard.jsx` → en el formulario de pago, desmarcar/quitar el checkbox "Sumar 10 puntos" (el backend ya soporta `givePoints: false`).
5. `frontend/src/pages/admin/AdminCargarPuntos.jsx` → eliminar el archivo entero.
6. `frontend/src/pages/socio/SocioPuntos.jsx` → eliminar el archivo entero.
7. `backend/routes/payments.routes.js` → cambiar `givePoints = true` por `false` por defecto (o pasar `givePoints: false` desde el frontend).
8. `backend/seed/seed.js` → quitar el bloque `PointTransaction.create([...])` y los campos `points` de los socios (opcional, solo para limpieza).

> Sin estos cambios el sistema simplemente queda "ahí sin usar": no estorba. Los pasos 1-6 son los necesarios para que desaparezca de la interfaz.

---

## 6. Quitar la COMUNIDAD (si el cliente no la quiere)

**Frontend:**

1. `frontend/src/App.jsx` → borrar las rutas `/socio/comunidad` y `/admin/comunidad` y la línea `import CommunityWall ...`.
2. `frontend/src/components/Navbar.jsx` → quitar las pestañas de Comunidad en `TABS`.
3. Eliminar el archivo `frontend/src/components/CommunityWall.jsx`.

**Backend:**
4. `backend/routes/posts.routes.js` → eliminar el archivo y su línea en `server.js`.
5. `backend/models/Post.js` → eliminar (opcional).
6. `backend/seed/seed.js` → quitar el bloque `Post.create([...])`.

---

## 7. Flujo de trabajo del gimnasio (resumen operativo)

1. **Recepción** es el rol clave: carga los pagos (actualiza cuota y ganancias) y los puntos (por DNI, al momento). Sin esa carga, ni el ranking ni el dashboard reflejan la realidad.
2. **El dueño/a** ve ganancias diarias/semanales/mensuales, socios al día vs. morosos, y gestiona el equipo.
3. **El entrenador** le carga la rutina al socio (campo `routine` del modelo `User`, editable desde `PUT /api/users/:id`).
4. **El socio** ve su rutina, marca ejercicios, consulta sus puntos y participa de la comunidad.

---

## 8. Roadmap sugerido (para justificar mantenimiento mensual)

- Reserva de clases desde el portal del socio.
- Canje de premios con puntos (catálogo + stock).
- Notificaciones por WhatsApp (cuota vencida, puntos ganados).
- App instalable (PWA).
- Cloudinary integrado para fotos de máquinas en la rutina.
