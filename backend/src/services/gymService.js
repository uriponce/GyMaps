// Combines Google Places data + local details + user contributions + reviews
// into a single object for the frontend. Never overwrites; computes displayed
// values dynamically from the contribution history.

import { store } from '../store/index.js';
import { searchNearbyGyms, fetchPlaceDetails } from './googlePlaces.js';
import { extractPriceFromWebsite } from './priceExtractor.js';
import { estimateZonePrice } from './zonePrices.js';

// One-day TTL so we don't re-call Place Details on every detail view.
const DETAILS_TTL_MS = 24 * 60 * 60 * 1000;

export async function hydrateDetailsFromGoogle(gym) {
  if (!gym?.place_id) return;
  const existing = await store.getDetails(gym.id);
  if (existing?.enriched_at) {
    const age = Date.now() - new Date(existing.enriched_at).getTime();
    if (age < DETAILS_TTL_MS) return;
  }
  try {
    const remote = await fetchPlaceDetails(gym.place_id);
    if (!remote) return;
    const website = remote.website ?? existing?.website ?? null;
    // Only run the heuristic scrape if we don't already have a snippet.
    const priceText = existing?.price_text ?? (website ? await extractPriceFromWebsite(website) : null);
    await store.setDetails(gym.id, {
      price_level: remote.price_level ?? existing?.price_level ?? null,
      price_text: priceText ?? null,
      description: remote.description ?? existing?.description ?? null,
      activities: mergeUnique(existing?.activities, remote.activities),
      benefits: existing?.benefits || [],
      website,
      phone: remote.phone ?? existing?.phone ?? null,
      hours: remote.hours ?? existing?.hours ?? null,
      open_now: remote.open_now ?? null,
      google_maps_url: remote.google_maps_url ?? existing?.google_maps_url ?? null,
      enriched_at: new Date().toISOString(),
    });
  } catch (err) {
    // Non-fatal — we still return whatever data we have.
    console.warn('place details failed:', err.message);
  }
}

function mergeUnique(a = [], b = []) {
  const out = [];
  const seen = new Set();
  for (const v of [...(a || []), ...(b || [])]) {
    const key = String(v).toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(v);
    }
  }
  return out;
}

export async function fetchAndPersistNearby({ lat, lng, radiusMeters }) {
  const remote = await searchNearbyGyms({ lat, lng, radiusMeters });
  const saved = [];
  for (const g of remote) {
    if (!g.lat || !g.lng) continue;
    const row = await store.upsertGym(g);
    saved.push(row);
  }
  return saved;
}

export async function enrichGym(gym) {
  const [details, reviews, contributions] = await Promise.all([
    store.getDetails(gym.id),
    store.listReviewsForGym(gym.id),
    store.listContributionsForGym(gym.id),
  ]);
  return combineGym(gym, { details, reviews, contributions });
}

export async function enrichGymList(gyms) {
  return Promise.all(gyms.map(enrichGym));
}

// -- Combination logic ------------------------------------------------------

function combineGym(gym, { details, reviews, contributions }) {
  const contributionsByField = groupBy(contributions, 'field');

  const price = resolvePrice({
    baseline: details?.price_level,
    website: details?.price_text,
    entries: contributionsByField.price || [],
    coords: { lat: gym.lat, lng: gym.lng },
  });
  const activities = resolveList(details?.activities, contributionsByField.activities || []);
  const benefits = resolveList(details?.benefits, contributionsByField.benefits || []);
  const description = resolveDescription(details?.description, contributionsByField.description || []);

  const userRating = reviews?.length
    ? reviews.reduce((acc, r) => acc + Number(r.rating), 0) / reviews.length
    : null;

  return {
    id: gym.id,
    place_id: gym.place_id,
    name: gym.name,
    lat: gym.lat,
    lng: gym.lng,
    address: gym.address,
    photo_url: gym.photo_url || null,
    rating: gym.rating ?? null,
    reviews_count: gym.user_ratings_total ?? null,
    user_rating: userRating,
    price,
    activities,
    benefits,
    description,
    website: details?.website || null,
    phone: details?.phone || null,
    hours: details?.hours || null,
    open_now: details?.open_now ?? gym.open_now ?? null,
    google_maps_url: details?.google_maps_url || null,
    reviews: (reviews || []).map((r) => ({
      id: r.id,
      rating: Number(r.rating),
      comment: r.comment,
      user_name: r.user_name || 'Usuario',
      created_at: r.created_at,
    })),
    contributions_count: contributions?.length || 0,
  };
}

// Priority chain: users (average if numeric) → website snippet → Google → zone hint.
// Always returns a label so the UI never has to say "Estimado" with no signal.
function resolvePrice({ baseline, website, entries, coords }) {
  if (entries.length) {
    const numeric = entries
      .map((e) => parseMoney(e.value))
      .filter((n) => Number.isFinite(n));
    if (numeric.length) {
      const avg = Math.round(numeric.reduce((a, b) => a + b, 0) / numeric.length);
      return {
        value: avg,
        label: `${formatMoney(avg)} / mes aprox.`,
        source: 'users',
        count: entries.length,
      };
    }
    const rawValues = entries.map((e) => normalizePrice(e.value)).filter(Boolean);
    if (rawValues.length) {
      const mode = modeOf(rawValues);
      return { value: mode, label: mode, source: 'users', count: entries.length };
    }
  }
  if (website) {
    return { value: website, label: website, source: 'website' };
  }
  if (baseline) {
    return { value: baseline, label: baseline, source: 'baseline' };
  }
  const zone = estimateZonePrice(coords || {});
  if (zone) {
    return { value: zone.label, label: zone.label, source: 'zone', zone: zone.zone };
  }
  return { value: null, label: 'Estimado', source: 'none' };
}

// "$18.500", "18500", "ARS 15.000 mensual" → 18500 / 15000.
function parseMoney(v) {
  if (v == null) return NaN;
  const s = String(v).replace(/\s+/g, '');
  // Strip currency markers, then treat "." and "," as thousand separators.
  const digits = s.replace(/(ars|pesos|usd|\$)/gi, '').replace(/[\.,]/g, '');
  const n = Number(digits.match(/\d+/)?.[0]);
  return Number.isFinite(n) && n >= 1000 ? n : NaN;
}

function formatMoney(n) {
  return '$' + n.toLocaleString('es-AR');
}

function resolveList(baseline, entries) {
  // Aggregate all contributed entries with frequency, then merge baseline.
  const counts = new Map();
  for (const b of baseline || []) counts.set(String(b).toLowerCase(), { label: b, count: 0, source: 'baseline' });
  for (const entry of entries) {
    const values = Array.isArray(entry.value) ? entry.value : [entry.value];
    for (const v of values) {
      if (!v) continue;
      const key = String(v).toLowerCase();
      const prev = counts.get(key);
      if (prev) prev.count += 1;
      else counts.set(key, { label: String(v), count: 1, source: 'users' });
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}

function resolveDescription(baseline, entries) {
  if (entries.length) {
    // Most recent contribution wins for display, but history is kept.
    const latest = [...entries].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
    return { text: String(latest.value), source: 'users', count: entries.length };
  }
  if (baseline) return { text: baseline, source: 'baseline' };
  return { text: 'Sin descripción aún. Sé el primero en aportar información.', source: 'none' };
}

function normalizePrice(v) {
  if (v == null) return null;
  const s = String(v).trim();
  return s || null;
}

function modeOf(arr) {
  const counts = new Map();
  for (const v of arr) counts.set(v, (counts.get(v) || 0) + 1);
  let best = null;
  let bestCount = -1;
  for (const [k, c] of counts) {
    if (c > bestCount) {
      best = k;
      bestCount = c;
    }
  }
  return best;
}

function groupBy(arr, key) {
  const out = {};
  for (const item of arr || []) {
    (out[item[key]] ||= []).push(item);
  }
  return out;
}
