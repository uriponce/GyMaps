export function formatPrice(price) {
  if (!price) return { label: 'Estimado', source: 'none' };
  if (price.source === 'none') return { label: 'Estimado', source: 'none' };
  return { label: price.label || 'Estimado', source: price.source, count: price.count };
}

export function formatRating(rating) {
  if (rating == null || Number.isNaN(Number(rating))) return '—';
  return Number(rating).toFixed(1);
}

export function haversineKm(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

export function formatDistance(km) {
  if (km == null || !Number.isFinite(km)) return null;
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

export function sourceBadge(source) {
  switch (source) {
    case 'users':
      return { text: 'Dato aportado por usuarios', cls: 'text-accent' };
    case 'baseline':
      return { text: 'Dato verificado', cls: 'text-accent-electric' };
    case 'website':
      return { text: 'Extraído del sitio del gimnasio', cls: 'text-accent-electric' };
    case 'zone':
      return { text: 'Estimado según la zona', cls: 'text-white/60' };
    case 'none':
    default:
      return { text: 'Estimado', cls: 'text-white/50' };
  }
}
