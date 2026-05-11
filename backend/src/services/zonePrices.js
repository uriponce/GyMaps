// Last-resort price hint when we have neither Google's price_level nor a
// website snippet nor user contributions. Coarse on purpose — a rough tier
// by neighborhood centroid, only used as a fallback.

const ZONES = [
  // Premium
  { name: 'Puerto Madero', lat: -34.6110, lng: -58.3636, tier: 'Premium',     radiusKm: 1.2 },
  { name: 'Recoleta',      lat: -34.5870, lng: -58.3974, tier: 'Premium',     radiusKm: 1.4 },
  { name: 'Palermo',       lat: -34.5760, lng: -58.4265, tier: 'Premium',     radiusKm: 2.2 },
  { name: 'Belgrano',      lat: -34.5600, lng: -58.4580, tier: 'Premium',     radiusKm: 1.6 },
  { name: 'Núñez',         lat: -34.5450, lng: -58.4620, tier: 'Premium',     radiusKm: 1.2 },
  // Medio
  { name: 'Caballito',     lat: -34.6190, lng: -58.4400, tier: 'Precio medio', radiusKm: 1.6 },
  { name: 'Villa Crespo',  lat: -34.5980, lng: -58.4400, tier: 'Precio medio', radiusKm: 1.2 },
  { name: 'Almagro',       lat: -34.6100, lng: -58.4200, tier: 'Precio medio', radiusKm: 1.2 },
  { name: 'Colegiales',    lat: -34.5740, lng: -58.4490, tier: 'Precio medio', radiusKm: 1.0 },
  { name: 'Chacarita',     lat: -34.5880, lng: -58.4560, tier: 'Precio medio', radiusKm: 1.0 },
  // Económico
  { name: 'Flores',        lat: -34.6280, lng: -58.4640, tier: 'Económico',    radiusKm: 1.4 },
  { name: 'Boedo',         lat: -34.6280, lng: -58.4140, tier: 'Económico',    radiusKm: 1.0 },
  { name: 'Liniers',       lat: -34.6400, lng: -58.5200, tier: 'Económico',    radiusKm: 1.6 },
  { name: 'Mataderos',     lat: -34.6570, lng: -58.5040, tier: 'Económico',    radiusKm: 1.6 },
];

export function estimateZonePrice({ lat, lng } = {}) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  let best = null;
  let bestScore = Infinity;
  for (const z of ZONES) {
    const d = haversineKm(lat, lng, z.lat, z.lng);
    if (d > z.radiusKm) continue;
    if (d < bestScore) {
      bestScore = d;
      best = z;
    }
  }
  if (best) return { label: best.tier, zone: best.name };
  // Outside mapped zones: default to a safe middle tier.
  return { label: 'Precio medio', zone: null };
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
