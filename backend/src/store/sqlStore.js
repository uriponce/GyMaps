// Postgres-backed store. Activated when DATABASE_URL is set.
// Mirrors the memoryStore surface so routes are store-agnostic.

import { query } from '../db/pool.js';

export const sqlStore = {
  async upsertGym(gym) {
    const sql = `
      INSERT INTO gyms (place_id, name, lat, lng, address, rating, photo_ref)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (place_id) DO UPDATE
        SET name = EXCLUDED.name,
            lat = EXCLUDED.lat,
            lng = EXCLUDED.lng,
            address = COALESCE(EXCLUDED.address, gyms.address),
            rating = COALESCE(EXCLUDED.rating, gyms.rating),
            photo_ref = COALESCE(EXCLUDED.photo_ref, gyms.photo_ref)
      RETURNING *;
    `;
    const { rows } = await query(sql, [
      gym.place_id,
      gym.name,
      gym.lat,
      gym.lng,
      gym.address ?? null,
      gym.rating ?? null,
      gym.photo_url ?? gym.photo_ref ?? null,
    ]);
    return mapGym(rows[0]);
  },

  async getGymById(id) {
    const { rows } = await query('SELECT * FROM gyms WHERE id = $1', [id]);
    return rows[0] ? mapGym(rows[0]) : null;
  },

  async getGymByPlaceId(placeId) {
    const { rows } = await query('SELECT * FROM gyms WHERE place_id = $1', [placeId]);
    return rows[0] ? mapGym(rows[0]) : null;
  },

  async listGymsNear({ lat, lng, radiusKm = 5 }) {
    // Rough bounding-box pre-filter; exact distance sort in JS.
    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180) || 1);
    const { rows } = await query(
      `SELECT * FROM gyms
       WHERE lat BETWEEN $1 AND $2 AND lng BETWEEN $3 AND $4`,
      [lat - latDelta, lat + latDelta, lng - lngDelta, lng + lngDelta]
    );
    return rows
      .map(mapGym)
      .map((g) => ({ ...g, _distanceKm: haversineKm(lat, lng, g.lat, g.lng) }))
      .filter((g) => g._distanceKm <= radiusKm)
      .sort((a, b) => a._distanceKm - b._distanceKm);
  },

  async listAllGyms() {
    const { rows } = await query('SELECT * FROM gyms');
    return rows.map(mapGym);
  },

  async setDetails(gymId, patch) {
    const { rows } = await query(
      `INSERT INTO gym_details (gym_id, price_level, price_text, description, activities, benefits)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (gym_id) DO UPDATE
         SET price_level = COALESCE(EXCLUDED.price_level, gym_details.price_level),
             price_text  = COALESCE(EXCLUDED.price_text,  gym_details.price_text),
             description = COALESCE(EXCLUDED.description, gym_details.description),
             activities = EXCLUDED.activities,
             benefits = EXCLUDED.benefits,
             updated_at = NOW()
       RETURNING *;`,
      [
        gymId,
        patch.price_level ?? null,
        patch.price_text ?? null,
        patch.description ?? null,
        JSON.stringify(patch.activities ?? []),
        JSON.stringify(patch.benefits ?? []),
      ]
    );
    return rows[0];
  },

  async getDetails(gymId) {
    const { rows } = await query('SELECT * FROM gym_details WHERE gym_id = $1', [gymId]);
    return rows[0] || null;
  },

  async createUser({ email, password_hash, display_name }) {
    const { rows } = await query(
      `INSERT INTO users (email, password_hash, display_name)
       VALUES ($1, $2, $3) RETURNING *`,
      [email, password_hash, display_name ?? email.split('@')[0]]
    );
    return rows[0];
  },

  async getUserByEmail(email) {
    const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0] || null;
  },

  async getUserById(id) {
    const { rows } = await query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async addReview({ gym_id, user_id, rating, comment }) {
    const { rows } = await query(
      `INSERT INTO reviews (gym_id, user_id, rating, comment)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [gym_id, user_id, rating, comment ?? null]
    );
    return rows[0];
  },

  async listReviewsForGym(gymId) {
    const { rows } = await query(
      `SELECT r.*, u.display_name AS user_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.gym_id = $1
       ORDER BY r.created_at DESC`,
      [gymId]
    );
    return rows;
  },

  async toggleFavorite({ user_id, gym_id }) {
    const existing = await query(
      'SELECT id FROM favorites WHERE user_id = $1 AND gym_id = $2',
      [user_id, gym_id]
    );
    if (existing.rows[0]) {
      await query('DELETE FROM favorites WHERE id = $1', [existing.rows[0].id]);
      return { favorited: false };
    }
    await query(
      'INSERT INTO favorites (user_id, gym_id) VALUES ($1, $2)',
      [user_id, gym_id]
    );
    return { favorited: true };
  },

  async listFavoritesForUser(user_id) {
    const { rows } = await query('SELECT * FROM favorites WHERE user_id = $1', [user_id]);
    return rows;
  },

  async addContribution({ gym_id, user_id, field, value }) {
    const { rows } = await query(
      `INSERT INTO user_contributions (gym_id, user_id, field, value)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [gym_id, user_id, field, JSON.stringify(value)]
    );
    return rows[0];
  },

  async listContributionsForGym(gymId) {
    const { rows } = await query(
      'SELECT * FROM user_contributions WHERE gym_id = $1',
      [gymId]
    );
    return rows;
  },
};

function mapGym(row) {
  return {
    id: row.id,
    place_id: row.place_id,
    name: row.name,
    lat: Number(row.lat),
    lng: Number(row.lng),
    address: row.address,
    rating: row.rating != null ? Number(row.rating) : null,
    photo_url: row.photo_ref,
    created_at: row.created_at,
  };
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
