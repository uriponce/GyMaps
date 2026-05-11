// Google Places wrapper. If GOOGLE_PLACES_API_KEY is not configured, we fall back
// to a static mock dataset so the full stack is demoable without any keys.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { config, hasGooglePlaces } from '../config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
let mockCache = null;

async function loadMock() {
  if (mockCache) return mockCache;
  const raw = await readFile(join(__dirname, '..', 'mock', 'gyms.json'), 'utf8');
  mockCache = JSON.parse(raw);
  return mockCache;
}

export async function searchNearbyGyms({ lat, lng, radiusMeters = 3000 }) {
  if (!hasGooglePlaces) {
    const mock = await loadMock();
    // Shift mock gyms to be relative to the requested location so they always show up.
    const anchor = mock[0];
    const dLat = lat - anchor.lat;
    const dLng = lng - anchor.lng;
    return mock.map((g) => ({ ...g, lat: g.lat + dLat, lng: g.lng + dLng }));
  }

  const url = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json');
  url.searchParams.set('location', `${lat},${lng}`);
  url.searchParams.set('radius', String(radiusMeters));
  url.searchParams.set('type', 'gym');
  url.searchParams.set('key', config.googlePlacesApiKey);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google Places HTTP ${res.status}`);
  const body = await res.json();
  if (body.status !== 'OK' && body.status !== 'ZERO_RESULTS') {
    throw new Error(`Google Places status: ${body.status} ${body.error_message ?? ''}`);
  }
  return (body.results || []).map((r) => ({
    place_id: r.place_id,
    name: r.name,
    lat: r.geometry?.location?.lat,
    lng: r.geometry?.location?.lng,
    address: r.vicinity ?? null,
    rating: r.rating ?? null,
    user_ratings_total: r.user_ratings_total ?? null,
    open_now: r.opening_hours?.open_now ?? null,
    photo_url: r.photos?.[0]
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${r.photos[0].photo_reference}&key=${config.googlePlacesApiKey}`
      : null,
    types: r.types || [],
  }));
}

// Google price_level (0-4) collapsed to three friendly tiers.
const PRICE_LEVEL_LABELS = {
  0: 'Económico',
  1: 'Económico',
  2: 'Precio medio',
  3: 'Premium',
  4: 'Premium',
};

// Map place types to our curated activity labels.
const TYPE_TO_ACTIVITIES = {
  yoga_studio: ['Yoga'],
  gym: ['Musculación'],
  fitness_center: ['Musculación', 'Funcional'],
  physiotherapist: ['Kinesiología'],
};

export async function fetchPlaceDetails(placeId) {
  if (!hasGooglePlaces || !placeId) return null;

  const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
  url.searchParams.set('place_id', placeId);
  url.searchParams.set(
    'fields',
    [
      'price_level',
      'editorial_summary',
      'opening_hours',
      'website',
      'formatted_phone_number',
      'international_phone_number',
      'types',
      'url',
    ].join(',')
  );
  url.searchParams.set('key', config.googlePlacesApiKey);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Place Details HTTP ${res.status}`);
  const body = await res.json();
  if (body.status !== 'OK' && body.status !== 'ZERO_RESULTS') {
    throw new Error(`Place Details status: ${body.status} ${body.error_message ?? ''}`);
  }

  const r = body.result || {};
  const activities = new Set();
  for (const t of r.types || []) {
    for (const a of TYPE_TO_ACTIVITIES[t] || []) activities.add(a);
  }

  return {
    price_level: r.price_level != null ? PRICE_LEVEL_LABELS[r.price_level] ?? null : null,
    description: r.editorial_summary?.overview ?? null,
    website: r.website ?? null,
    phone: r.formatted_phone_number ?? r.international_phone_number ?? null,
    hours: r.opening_hours?.weekday_text ?? null,
    open_now: r.opening_hours?.open_now ?? null,
    google_maps_url: r.url ?? null,
    activities: Array.from(activities),
  };
}
