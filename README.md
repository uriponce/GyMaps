# GymMap

Web app full-stack para descubrir gimnasios cercanos en un mapa interactivo,
combinando datos de **Google Places** con información propia y contenido
generado por usuarios (reviews, precios, actividades, beneficios).

![ref](references/ui%201.jpg)

---

## 🧱 Arquitectura

```
Proyecto GyMaps/
├── backend/       Node.js + Express + PostgreSQL (o in-memory fallback)
├── frontend/      React + Vite + Tailwind (dark mode, Google Maps JS API)
└── references/    Inspiración visual
```

**Regla clave:** el frontend nunca llama a Google Places. Todo pasa por el backend:

```
  [React] ── /api ──► [Express] ── Places API ──► [Google]
                           │
                           └─► PostgreSQL (gyms, details, reviews, contributions…)
```

---

## 🚀 Arranque rápido (sin llaves)

El proyecto arranca sin credenciales. Usa datos mock + almacenamiento en memoria.

```bash
# 1) backend
cd backend
npm install
cp .env.example .env
npm run dev                    # → http://localhost:4000

# 2) frontend (en otra terminal)
cd frontend
npm install
cp .env.example .env
npm run dev                    # → http://localhost:5173
```

> El mapa de Google requiere `VITE_GOOGLE_MAPS_KEY`. Sin esa key, el resto de la
> UI sigue funcionando y muestra un banner indicándolo.

---

## 🔐 Modo producción

1. **Google Places API Key** → `backend/.env` → `GOOGLE_PLACES_API_KEY=...`
2. **PostgreSQL** → `backend/.env` → `DATABASE_URL=postgres://...`
3. `cd backend && npm run db:init` (aplica `src/db/schema.sql`).
4. **Google Maps JavaScript API Key** (frontend, restringida por HTTP referer) → `frontend/.env` → `VITE_GOOGLE_MAPS_KEY=...`

---

## 🎨 Diseño

- Dark mode premium: fondo `#07080b`, cards `#11141b`, acento amarillo `#F5D90A`, secundario azul eléctrico `#2F7DFD`.
- Tipografías: **Inter** (UI) + **Space Grotesk** (display).
- Sidebar + Map sincronizados (hover/click/pan).
- Animaciones suaves (`fade-up`, `slide-in-right`).

---

## 🧠 Lógica de datos

Los valores mostrados (precio, actividades, beneficios, descripción) se calculan
**dinámicamente** en `backend/src/services/gymService.js`:

| Campo       | Regla                                              |
|-------------|----------------------------------------------------|
| precio      | moda de las contribuciones; fallback a baseline → "Estimado" |
| actividades | unión ordenada por frecuencia (baseline + users)   |
| beneficios  | idem                                               |
| descripción | contribución más reciente; fallback a baseline     |

> Nunca se sobrescriben datos. Todas las contribuciones viven en
> `user_contributions` y la UI muestra "**Dato aportado por usuarios**".

---

## 📑 Endpoints

Ver `backend/README.md`. Resumen:

- `GET /gyms?lat&lng&radius` · `GET /gyms/:id`
- `POST /reviews` · `POST /contributions` · `POST /favorites`
- `POST /auth/register` · `POST /auth/login` · `GET /auth/me`

---

## 🗃️ Base de datos

`backend/src/db/schema.sql` — tablas: `gyms`, `gym_details`, `users`, `reviews`,
`favorites`, `user_contributions`. Multiples contribuciones por campo están
permitidas por diseño.

---

## 📁 Referencias

Las imágenes en `/references` se usaron como inspiración visual (layout
sidebar+map, cards con foto, map dark, panel de detalle).
