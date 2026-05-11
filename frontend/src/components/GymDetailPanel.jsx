import { useMemo } from 'react';
import clsx from 'clsx';
import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';
import { formatRating, sourceBadge, haversineKm, formatDistance } from '../utils/format.js';
import { analyzeGym, TONE_CLASSES, TIER_STYLES } from '../utils/scoring.js';
import ReviewSection from './ReviewSection.jsx';
import AddDataForm from './AddDataForm.jsx';
import PriceContribution from './PriceContribution.jsx';

export default function GymDetailPanel() {
  const { selectedId, selectedGym, selectGym, favorites, toggleFavorite, center } = useGym();
  const analysis = useMemo(() => analyzeGym(selectedGym), [selectedGym]);

  return (
    <aside className="w-[460px] shrink-0 h-full border-l border-ink-600/60 bg-ink-900/70 backdrop-blur-md flex flex-col">
      {!selectedId ? (
        <EmptyDetail />
      ) : (
        <DetailContent
          gym={selectedGym}
          selectedId={selectedId}
          analysis={analysis}
          isFavorite={selectedGym && favorites.has(selectedGym.id)}
          toggleFavorite={toggleFavorite}
          selectGym={selectGym}
          distanceKm={selectedGym ? haversineKm(center, selectedGym) : null}
        />
      )}
    </aside>
  );
}

function EmptyDetail() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
      <div className="w-16 h-16 rounded-2xl bg-ink-800/80 border border-ink-500/40 flex items-center justify-center text-accent/80 mb-5">
        <Icon.Dumbbell className="w-7 h-7" />
      </div>
      <h3 className="font-display text-[20px] font-bold tracking-tight">Elegí un gimnasio</h3>
      <p className="text-[13px] text-white/50 mt-2 max-w-[240px] leading-relaxed">
        Tocá un marcador en el mapa o una card para ver el detalle, precios y reviews.
      </p>
    </div>
  );
}

function DetailContent({ gym, selectedId, analysis, isFavorite, toggleFavorite, selectGym, distanceKm }) {
  const isLoading = !gym || gym.id !== selectedId;
  const tierStyle = TIER_STYLES[analysis.tier];
  const directionsUrl = gym
    ? `https://www.google.com/maps/dir/?api=1&destination=${gym.lat},${gym.lng}`
    : null;

  return (
    <div className="relative flex flex-col h-full">
      <button
        type="button"
        onClick={() => selectGym(null)}
        className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-ink-950/75
                   hover:bg-ink-800 text-white flex items-center justify-center transition"
        aria-label="Cerrar"
      >
        <Icon.Close className="w-5 h-5" />
      </button>

      <div className="overflow-y-auto flex-1">
        {/* Hero image */}
        <div className="relative h-60 bg-ink-700">
          {gym?.photo_url ? (
            <img src={gym.photo_url} alt={gym.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/30">
              <Icon.Dumbbell className="w-10 h-10" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/30 to-transparent" />
          {gym && analysis.tier !== 'basic' && (
            <div className={clsx('absolute top-4 left-4 pill font-semibold backdrop-blur', tierStyle.classes)}>
              {tierStyle.label}
            </div>
          )}
        </div>

        <div className="px-6 pt-5 pb-8 -mt-10 relative">
          {isLoading && (
            <>
              <div className="h-7 w-56 bg-ink-700/60 rounded animate-pulse" />
              <div className="h-4 w-40 bg-ink-700/60 rounded animate-pulse mt-3" />
            </>
          )}

          {gym && (
            <>
              {/* Name + quick stats */}
              <h1 className="font-display text-[26px] font-bold leading-[1.15] tracking-tight">
                {gym.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12.5px] text-white/65">
                <span className="inline-flex items-center gap-1.5">
                  <Icon.Star className="w-4 h-4 text-accent" />
                  <span className="font-semibold text-white">
                    {formatRating(gym.user_rating ?? gym.rating)}
                  </span>
                  {(gym.reviews_count || gym.reviews?.length) > 0 && (
                    <span className="text-white/45">
                      · {gym.reviews_count || gym.reviews.length}
                    </span>
                  )}
                </span>
                {distanceKm != null && (
                  <span className="inline-flex items-center gap-1">
                    <Icon.MapPin className="w-3.5 h-3.5" />
                    {formatDistance(distanceKm)}
                  </span>
                )}
                {gym.open_now != null && (
                  <span className={clsx('pill !py-0.5 font-semibold text-[11px]',
                    gym.open_now
                      ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30'
                      : 'bg-red-400/10 text-red-300 border border-red-400/30')}>
                    {gym.open_now ? 'Abierto ahora' : 'Cerrado'}
                  </span>
                )}
              </div>

              {/* Action bar */}
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(gym.id)}
                  className={clsx(
                    'btn !py-2.5 text-sm',
                    isFavorite
                      ? 'bg-accent text-ink-950'
                      : 'bg-ink-800 text-white border border-ink-500/50 hover:border-accent/60'
                  )}
                >
                  <Icon.Heart filled={isFavorite} className="w-[18px] h-[18px]" />
                  {isFavorite ? 'Guardado' : 'Guardar'}
                </button>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn !py-2.5 text-sm bg-accent-electric text-white hover:brightness-110"
                >
                  <Icon.MapPin className="w-[18px] h-[18px]" />
                  Cómo llegar
                </a>
              </div>

              {/* Decision panel */}
              <Section title="¿Por qué elegir este gimnasio?">
                <div className="card p-4 space-y-3">
                  {analysis.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.tags.map((t) => (
                        <span
                          key={t.label}
                          className={clsx('pill text-[11px] font-semibold', TONE_CLASSES[t.tone])}
                        >
                          {t.label}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-[14px] text-white/85 leading-relaxed">
                    {analysis.summary}
                  </p>
                  {analysis.tags.length === 0 && (
                    <p className="text-[12px] text-white/45">
                      Aún no hay suficientes datos para destacar fortalezas.
                    </p>
                  )}
                </div>
              </Section>

              <Section title="Actividades">
                {gym.activities?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {gym.activities.map((a) => (
                      <span
                        key={a.label}
                        className="pill bg-ink-800 border border-ink-500/40"
                      >
                        <Icon.Dumbbell className="w-3.5 h-3.5 text-accent" />
                        <span className="font-medium">{a.label}</span>
                        {a.count > 0 && (
                          <span className="text-white/40">· {a.count}</span>
                        )}
                      </span>
                    ))}
                  </div>
                ) : (
                  <EmptyState text="Todavía no hay actividades. Agregá la primera abajo." />
                )}
              </Section>

              <Section title="Precio">
                <PriceContribution gym={gym} />
              </Section>

              <Section title="Beneficios">
                {gym.benefits?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {gym.benefits.map((b) => (
                      <span
                        key={b.label}
                        className="pill bg-accent-electric/10 text-accent-electric border border-accent-electric/30"
                      >
                        {b.label}
                      </span>
                    ))}
                  </div>
                ) : (
                  <EmptyState text="Sin beneficios cargados. Aportá los tuyos." />
                )}
              </Section>

              <Section title="Ubicación">
                {gym.address ? (
                  <p className="text-[13.5px] text-white/75 leading-relaxed flex items-start gap-2">
                    <Icon.MapPin className="w-4 h-4 mt-0.5 text-accent shrink-0" />
                    <span>{gym.address}</span>
                  </p>
                ) : (
                  <EmptyState text="Sin dirección registrada." />
                )}
                {gym.google_maps_url && (
                  <a
                    href={gym.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pill mt-3 bg-ink-800 border border-ink-500/40 hover:border-accent/50 transition"
                  >
                    Ver en Google Maps ↗
                  </a>
                )}
              </Section>

              {(gym.website || gym.phone) && (
                <Section title="Contacto">
                  <div className="flex flex-wrap gap-2">
                    {gym.website && (
                      <a
                        href={gym.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pill bg-ink-800 border border-ink-500/40 hover:border-accent/50 transition"
                      >
                        Sitio web ↗
                      </a>
                    )}
                    {gym.phone && (
                      <a
                        href={`tel:${gym.phone.replace(/\s+/g, '')}`}
                        className="pill bg-ink-800 border border-ink-500/40 hover:border-accent/50 transition"
                      >
                        {gym.phone}
                      </a>
                    )}
                  </div>
                </Section>
              )}

              {gym.hours?.length > 0 && (
                <Section title="Horarios">
                  <ul className="text-[13px] text-white/75 leading-relaxed space-y-1 card p-4">
                    {gym.hours.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </Section>
              )}

              <Section title="Descripción">
                <p className="text-[14px] text-white/80 leading-relaxed">
                  {gym.description?.text}
                </p>
                <SourceLine source={gym.description?.source} />
              </Section>

              <Section title="Reviews">
                <ReviewSection gym={gym} />
              </Section>

              <Section title="Aportá datos">
                <AddDataForm gym={gym} />
              </Section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="mt-7">
      <h3 className="label mb-3">{title}</h3>
      {children}
    </section>
  );
}

function EmptyState({ text }) {
  return <p className="text-[13px] text-white/50 italic">{text}</p>;
}

function SourceLine({ source }) {
  const { text, cls } = sourceBadge(source);
  return (
    <p className={'mt-2 text-[11px] uppercase tracking-wider ' + cls}>{text}</p>
  );
}
