# GymMap — Backend

Express API that brokers Google Places, a PostgreSQL store, and user-generated
gym data (reviews, contributions, favorites).

## Quick start (zero config)

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

With no keys set, the API runs in **mock + in-memory mode**:
- `GET /gyms?lat=...&lng=...` returns the mock dataset (`src/mock/gyms.json`).
- No Postgres needed — state lives in process memory.

## Production mode

1. Fill `.env`:
   - `GOOGLE_PLACES_API_KEY` → real Places API key.
   - `DATABASE_URL` → Postgres connection string.
2. `npm run db:init` to apply `src/db/schema.sql`.
3. `npm start`.

## Endpoints

| Method | Path                         | Auth | Description |
|--------|------------------------------|------|-------------|
| GET    | `/health`                    | —    | Diagnostic |
| POST   | `/auth/register`             | —    | Create user |
| POST   | `/auth/login`                | —    | Get JWT |
| GET    | `/auth/me`                   | ✔    | Current user |
| GET    | `/gyms?lat&lng&radius`       | —    | Nearby gyms (Places + local merge) |
| GET    | `/gyms/:id`                  | —    | Full gym detail |
| POST   | `/reviews`                   | ✔    | Add review `{gym_id, rating, comment}` |
| GET    | `/reviews?gym_id=`           | —    | List reviews |
| POST   | `/contributions`             | ✔    | Contribute `{gym_id, field, value}` |
| GET    | `/contributions?gym_id=`     | —    | List raw contributions |
| POST   | `/favorites`                 | ✔    | Toggle favorite `{gym_id}` |
| GET    | `/favorites`                 | ✔    | List user favorites |

## Data combination

Displayed values for price / activities / benefits are computed at read time in
`services/gymService.js`:
- **price** → mode of user contributions, falling back to baseline.
- **activities** / **benefits** → frequency-ranked aggregation.
- Nothing is ever overwritten; every contribution is kept in `user_contributions`.
- Missing fields surface as `"Estimado"` / `"Desconocido"` to the frontend.
