import { useMemo } from 'react';
import clsx from 'clsx';
import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';
import { formatPrice, formatRating, haversineKm, formatDistance } from '../utils/format.js';
import { analyzeGym, TONE_CLASSES, TIER_STYLES } from '../utils/scoring.js';

export default function GymCard({ gym }) {
  const {
    hoveredId, setHoveredId,
    selectedId, selectGym,
    favorites, toggleFavorite,
    center,
  } = useGym();

  const isHovered = hoveredId === gym.id;
  const isSelected = selectedId === gym.id;
  const isFavorite = favorites.has(gym.id);
  const price = formatPrice(gym.price);
  const analysis = useMemo(() => analyzeGym(gym), [gym]);
  const tierStyle = TIER_STYLES[analysis.tier];
  const topTags = analysis.tags.slice(0, 2);
  const distance = formatDistance(haversineKm(center, gym));

  return (
    <article
      onMouseEnter={() => setHoveredId(gym.id)}
      onMouseLeave={() => setHoveredId(null)}
      onClick={() => selectGym(gym.id)}
      className={clsx(
        'card card-hover cursor-pointer p-3 animate-fade-up',
        isHovered && 'border-accent/60 shadow-glow',
        isSelected && 'ring-2 ring-accent'
      )}
    >
      <div className="relative h-32 rounded-xl overflow-hidden bg-ink-700">
        {gym.photo_url ? (
          <img
            src={gym.photo_url}
            alt={gym.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30">
            <Icon.Dumbbell className="w-8 h-8" />
          </div>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(gym.id);
          }}
          className={clsx(
            'absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition',
            isFavorite
              ? 'bg-accent text-ink-950'
              : 'bg-ink-950/70 text-white/80 hover:text-accent hover:bg-ink-950'
          )}
          aria-label="Favorito"
        >
          <Icon.Heart filled={isFavorite} className="w-4 h-4" />
        </button>
        {analysis.tier !== 'basic' && (
          <div className={clsx('absolute top-2 left-2 pill !py-0.5 text-[10.5px] font-semibold backdrop-blur', tierStyle.classes)}>
            {tierStyle.label}
          </div>
        )}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
          <span className="pill !py-0.5 bg-ink-950/80 text-white backdrop-blur">
            <Icon.Star className="w-3.5 h-3.5 text-accent" />
            {formatRating(gym.user_rating ?? gym.rating)}
          </span>
          {gym.open_now != null && (
            <span className={clsx('pill !py-0.5 text-[10.5px] font-semibold backdrop-blur',
              gym.open_now
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                : 'bg-red-500/25 text-red-200 border border-red-400/40')}>
              {gym.open_now ? 'Abierto' : 'Cerrado'}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 px-1 pb-0.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-[15px] leading-snug line-clamp-1 tracking-tight">
            {gym.name}
          </h3>
          {distance && (
            <span className="text-[11.5px] text-white/50 shrink-0 mt-0.5">
              {distance}
            </span>
          )}
        </div>
        {gym.address && (
          <p className="text-[12px] text-white/45 mt-0.5 line-clamp-1">{gym.address}</p>
        )}

        {topTags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {topTags.map((t) => (
              <span key={t.label} className={clsx('pill !py-0.5 text-[10.5px] font-semibold', TONE_CLASSES[t.tone])}>
                {t.label}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-2.5 gap-2">
          <span
            className={clsx(
              'pill !py-0.5 text-[11px] font-semibold',
              price.source === 'none'
                ? 'bg-ink-700/60 text-white/60'
                : 'bg-accent/15 text-accent border border-accent/30'
            )}
            title={price.source === 'users' ? 'Aportado por usuarios' : undefined}
          >
            {price.label}
          </span>
          {price.source === 'users' && price.count > 0 && (
            <span className="text-[10.5px] text-white/40">
              {price.count} aporte{price.count === 1 ? '' : 's'}
            </span>
          )}
          {price.source === 'zone' && (
            <span className="text-[10.5px] text-white/40">según la zona</span>
          )}
          {price.source === 'website' && (
            <span className="text-[10.5px] text-white/40">desde el sitio</span>
          )}
        </div>
      </div>
    </article>
  );
}
