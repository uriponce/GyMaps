-- GymMap schema
-- Safe to run multiple times (uses IF NOT EXISTS / ON CONFLICT).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS gyms (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id    TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  lat         DOUBLE PRECISION NOT NULL,
  lng         DOUBLE PRECISION NOT NULL,
  address     TEXT,
  rating      NUMERIC(3, 2),
  photo_ref   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS gyms_location_idx ON gyms (lat, lng);

CREATE TABLE IF NOT EXISTS gym_details (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id      UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  price_level TEXT,
  price_text  TEXT,
  description TEXT,
  activities  JSONB NOT NULL DEFAULT '[]',
  benefits    JSONB NOT NULL DEFAULT '[]',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (gym_id)
);

-- Safe to re-run: adds the column on existing installs without touching data.
ALTER TABLE gym_details ADD COLUMN IF NOT EXISTS price_text TEXT;

CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name  TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id     UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating     INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS reviews_gym_idx ON reviews (gym_id);

CREATE TABLE IF NOT EXISTS favorites (
  id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gym_id  UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  UNIQUE (user_id, gym_id)
);

-- Multiple contributions per field are allowed.
-- Displayed values are computed dynamically (see services/gymService.js).
CREATE TABLE IF NOT EXISTS user_contributions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id     UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  field      TEXT NOT NULL CHECK (field IN ('price', 'activities', 'benefits', 'description')),
  value      JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS contributions_gym_field_idx ON user_contributions (gym_id, field);
