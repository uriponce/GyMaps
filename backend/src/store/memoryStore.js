// In-memory fallback store. Activated when DATABASE_URL is empty.
// Shape mirrors the SQL schema closely so route handlers work with either.

import { randomUUID } from 'node:crypto';

const state = {
  gyms: new Map(),              // id -> gym
  gymsByPlaceId: new Map(),     // place_id -> id
  details: new Map(),           // gym_id -> details
  users: new Map(),             // id -> user
  usersByEmail: new Map(),      // email -> id
  reviews: [],                  // {id, gym_id, user_id, rating, comment, created_at}
  favorites: [],                // {id, user_id, gym_id}
  contributions: [],            // {id, gym_id, user_id, field, value, created_at}
};

export const memoryStore = {
  // ---- gyms ----
  upsertGym(gym) {
    const existingId = state.gymsByPlaceId.get(gym.place_id);
    if (existingId) {
      const current = state.gyms.get(existingId);
      const merged = { ...current, ...gym, id: existingId };
      state.gyms.set(existingId, merged);
      return merged;
    }
    const id = randomUUID();
    const record = {
      id,
      place_id: gym.place_id,
      name: gym.name,
      lat: gym.lat,
      lng: gym.lng,
      address: gym.address ?? null,
      rating: gym.rating ?? null,
      user_ratings_total: gym.user_ratings_total ?? null,
      open_now: gym.open_now ?? null,
      photo_url: gym.photo_url ?? null,
      created_at: new Date().toISOString(),
    };
    state.gyms.set(id, record);
    state.gymsByPlaceId.set(gym.place_id, id);
    return record;
  },
  getGymById(id) {
    return state.gyms.get(id) || null;
  },
  getGymByPlaceId(placeId) {
    const id = state.gymsByPlaceId.get(placeId);
    return id ? state.gyms.get(id) : null;
  },
  listGymsNear({ lat, lng, radiusKm = 5 }) {
    const all = [...state.gyms.values()];
    return all
      .map((g) => ({ ...g, _distanceKm: haversineKm(lat, lng, g.lat, g.lng) }))
      .filter((g) => g._distanceKm <= radiusKm)
      .sort((a, b) => a._distanceKm - b._distanceKm);
  },
  listAllGyms() {
    return [...state.gyms.values()];
  },

  // ---- details ----
  setDetails(gymId, patch) {
    const current = state.details.get(gymId) || {
      id: randomUUID(),
      gym_id: gymId,
      price_level: null,
      price_text: null,
      description: null,
      activities: [],
      benefits: [],
      website: null,
      phone: null,
      hours: null,
      open_now: null,
      google_maps_url: null,
      enriched_at: null,
    };
    const next = { ...current, ...patch, updated_at: new Date().toISOString() };
    state.details.set(gymId, next);
    return next;
  },
  getDetails(gymId) {
    return state.details.get(gymId) || null;
  },

  // ---- users ----
  createUser({ email, password_hash, display_name }) {
    if (state.usersByEmail.has(email)) {
      throw new Error('email already registered');
    }
    const id = randomUUID();
    const user = {
      id,
      email,
      password_hash,
      display_name: display_name ?? email.split('@')[0],
      created_at: new Date().toISOString(),
    };
    state.users.set(id, user);
    state.usersByEmail.set(email, id);
    return user;
  },
  getUserByEmail(email) {
    const id = state.usersByEmail.get(email);
    return id ? state.users.get(id) : null;
  },
  getUserById(id) {
    return state.users.get(id) || null;
  },

  // ---- reviews ----
  addReview({ gym_id, user_id, rating, comment }) {
    const review = {
      id: randomUUID(),
      gym_id,
      user_id,
      rating,
      comment: comment ?? null,
      created_at: new Date().toISOString(),
    };
    state.reviews.push(review);
    return review;
  },
  listReviewsForGym(gymId) {
    return state.reviews
      .filter((r) => r.gym_id === gymId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  // ---- favorites ----
  toggleFavorite({ user_id, gym_id }) {
    const idx = state.favorites.findIndex((f) => f.user_id === user_id && f.gym_id === gym_id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      return { favorited: false };
    }
    state.favorites.push({ id: randomUUID(), user_id, gym_id });
    return { favorited: true };
  },
  listFavoritesForUser(user_id) {
    return state.favorites.filter((f) => f.user_id === user_id);
  },

  // ---- contributions ----
  addContribution({ gym_id, user_id, field, value }) {
    const record = {
      id: randomUUID(),
      gym_id,
      user_id,
      field,
      value,
      created_at: new Date().toISOString(),
    };
    state.contributions.push(record);
    return record;
  },
  listContributionsForGym(gymId) {
    return state.contributions.filter((c) => c.gym_id === gymId);
  },
};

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
