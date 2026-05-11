// Intelligence layer — derives smart tags, a 0-100 score, a friendly tier and
// a one-sentence summary from the enriched gym payload.
//
// Everything here is read-only: no gym data is mutated, no new facts are invented.
// If a signal is missing (e.g. open_now === null), the corresponding tag is skipped.

const CLASS_KEYWORDS = [
  'yoga',
  'crossfit',
  'funcional',
  'pilates',
  'spinning',
  'zumba',
  'boxeo',
  'clases',
];

export const TAG_DEFS = {
  economico:   { label: 'Económico',           tone: 'green',   summary: 'económico' },
  topRating:   { label: 'Alta valoración',     tone: 'accent',  summary: 'con excelentes valoraciones' },
  openNow:     { label: 'Abierto ahora',       tone: 'emerald', summary: 'abierto ahora' },
  complete:    { label: 'Muy completo',        tone: 'electric',summary: 'con muchas opciones' },
  classes:     { label: 'Ideal para clases',   tone: 'violet',  summary: 'ideal para clases' },
  popular:     { label: 'Popular',             tone: 'amber',   summary: 'muy concurrido' },
};

// Tailwind classes per tone. Kept here so TAG_DEFS stays presentation-agnostic.
export const TONE_CLASSES = {
  green:    'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30',
  emerald:  'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30',
  accent:   'bg-accent/15 text-accent border border-accent/30',
  electric: 'bg-accent-electric/15 text-accent-electric border border-accent-electric/30',
  violet:   'bg-violet-500/15 text-violet-200 border border-violet-400/30',
  amber:    'bg-amber-400/15 text-amber-200 border border-amber-400/30',
};

export const TIER_STYLES = {
  top:   { label: 'Muy recomendado', classes: 'bg-accent text-ink-950' },
  good:  { label: 'Buena opción',    classes: 'bg-accent-electric/20 text-accent-electric border border-accent-electric/40' },
  basic: { label: 'Opción básica',   classes: 'bg-ink-700/80 text-white/70 border border-ink-500/40' },
};

export function analyzeGym(gym) {
  if (!gym) return { tags: [], score: 0, tier: 'basic', tierLabel: 'Opción básica', summary: '' };

  const tags = [];

  const priceLabel = (gym.price?.label || '').toLowerCase();
  const isFree = priceLabel.includes('gratis');
  const isCheap = priceLabel === '$' || isFree || priceLabel.includes('econom') || priceLabel.includes('bajo');
  if (isCheap) tags.push(TAG_DEFS.economico);

  const rating = Number(gym.user_rating ?? gym.rating ?? 0);
  const reviewsCount = (gym.reviews?.length ?? 0) + (gym.reviews_count ?? 0);

  if (rating >= 4.5) tags.push(TAG_DEFS.topRating);

  if (gym.open_now === true) tags.push(TAG_DEFS.openNow);

  const activities = gym.activities || [];
  const benefits = gym.benefits || [];
  if (activities.length + benefits.length >= 5) tags.push(TAG_DEFS.complete);

  const hasClasses = activities.some((a) => {
    const label = (a.label || '').toLowerCase();
    return CLASS_KEYWORDS.some((kw) => label.includes(kw));
  });
  if (hasClasses) tags.push(TAG_DEFS.classes);

  if (rating >= 4 && reviewsCount >= 5 && !tags.includes(TAG_DEFS.topRating)) {
    tags.push(TAG_DEFS.popular);
  }

  const score = computeScore({ rating, reviewsCount, activities, benefits, priceLabel, openNow: gym.open_now });
  const { tier, tierLabel } = tierFromScore(score);
  const summary = buildSummary(tags);

  return { tags, score, tier, tierLabel, summary };
}

function computeScore({ rating, reviewsCount, activities, benefits, priceLabel, openNow }) {
  // Rating: up to 40 pts (linear from 3→5).
  const ratingPts = rating > 0 ? clamp((rating - 3) / 2, 0, 1) * 40 : 0;

  // Popularity (reviews volume): up to 15 pts, saturates at 50 reviews.
  const reviewPts = clamp(reviewsCount / 50, 0, 1) * 15;

  // Data completeness: activities + benefits count, saturates at 8.
  const completenessPts = clamp((activities.length + benefits.length) / 8, 0, 1) * 20;

  // Price clarity: 10 pts if we have a concrete label (not "Estimado").
  const pricePts = priceLabel && priceLabel !== 'estimado' ? 10 : 0;

  // Availability signal: 15 pts if we know it's open now, 5 pts if we know hours at all.
  const availabilityPts = openNow === true ? 15 : openNow === false ? 0 : 5;

  return Math.round(ratingPts + reviewPts + completenessPts + pricePts + availabilityPts);
}

function tierFromScore(score) {
  if (score >= 75) return { tier: 'top', tierLabel: 'Muy recomendado' };
  if (score >= 55) return { tier: 'good', tierLabel: 'Buena opción' };
  return { tier: 'basic', tierLabel: 'Opción básica' };
}

function buildSummary(tags) {
  if (!tags.length) return 'Gimnasio con información básica disponible.';
  const parts = tags.map((t) => t.summary);
  if (parts.length === 1) return `Gimnasio ${parts[0]}.`;
  const last = parts.pop();
  return `Gimnasio ${parts.join(', ')} y ${last}.`;
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

// Predicates used by the intent filter.
export const INTENT_MATCHERS = {
  cheap:     (g, a) => a.tags.includes(TAG_DEFS.economico),
  top_rated: (g, a) => a.tags.includes(TAG_DEFS.topRating) || a.tags.includes(TAG_DEFS.popular),
  classes:   (g, a) => a.tags.includes(TAG_DEFS.classes),
  open_now:  (g, a) => a.tags.includes(TAG_DEFS.openNow),
};
