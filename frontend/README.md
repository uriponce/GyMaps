# GymMap — Frontend

React + Vite + Tailwind. Dark dashboard con sidebar + mapa sincronizado + panel de detalle.

## Setup

```bash
cd frontend
npm install
cp .env.example .env
# editar .env con VITE_GOOGLE_MAPS_KEY
npm run dev
```

Abre http://localhost:5173. El dev server usa `/api/*` para proxear al backend en `localhost:4000`.

## Estructura

```
src/
  api/client.js          — fetch wrapper + auth token storage
  context/GymContext.jsx — estado global (gyms, filtros, auth, favoritos, selección)
  hooks/useGoogleMaps.js — carga perezosa del JS SDK de Google Maps
  utils/                 — mapStyle dark + formatters
  components/
    Navbar.jsx           — logo, buscador, filtros, login
    Sidebar.jsx          — lista de gyms scrollable
    GymCard.jsx          — card con foto, rating, precio, actividades
    MapView.jsx          — Google Maps con markers y sincronización
    GymDetailPanel.jsx   — overlay con detalle completo
    ReviewSection.jsx    — lista + formulario de reviews
    AddDataForm.jsx      — aportar precio/actividades/beneficios/descripción
    AuthModal.jsx        — login / registro
```

## Sincronización

- Hover sobre card → marker cambia de color.
- Click sobre marker → abre detalle + pan del mapa.
- Movimiento del mapa (`idle` event) → debounced setCenter → refetch automático vía `GymContext`.

## Datos faltantes

Si el backend no tiene precio, el frontend muestra **"Estimado"** (ver `utils/format.js`).
Cualquier campo aportado por usuarios lleva la leyenda **"Dato aportado por usuarios"**.
