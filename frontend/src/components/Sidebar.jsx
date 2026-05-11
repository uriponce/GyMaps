import { useState } from 'react';
import clsx from 'clsx';
import { useGym } from '../context/GymContext.jsx';
import GymCard from './GymCard.jsx';
import ZoneSelectorModal from './ZoneSelectorModal.jsx';
import { Icon } from './icons.jsx';

const INTENTS = [
  { id: 'cheap',     label: 'Baratos' },
  { id: 'top_rated', label: 'Mejor valorados' },
  { id: 'open_now',  label: 'Abiertos ahora' },
  { id: 'classes',   label: 'Con clases' },
];

export default function Sidebar() {
  const {
    gyms, loading, error, allGymsCount,
    zoneLabel, user, favoriteGyms, setAuthOpen,
    filters, setFilters,
  } = useGym();
  const [view, setView] = useState('nearby'); // 'nearby' | 'favs'
  const [zoneOpen, setZoneOpen] = useState(false);

  const isFavs = view === 'favs';
  const list = isFavs ? favoriteGyms : gyms;

  const toggleIntent = (id) => {
    setFilters((f) => ({ ...f, intent: f.intent === id ? 'all' : id }));
  };

  return (
    <>
      <aside className="w-[380px] shrink-0 h-full border-r border-ink-600/60 bg-ink-900/60 backdrop-blur-md flex flex-col">
        <div className="px-6 pt-7 pb-4">
          <h2 className="font-display text-[28px] font-bold leading-[1.15] tracking-tight">
            {isFavs ? (
              <>Tus <span className="text-accent">favoritos</span></>
            ) : (
              <>Gimnasios cerca <span className="text-accent">tuyo</span></>
            )}
          </h2>
          <p className="text-[13px] text-white/45 mt-2">
            {isFavs
              ? user
                ? `${favoriteGyms.length} guardados`
                : 'Iniciá sesión para ver tus gimnasios guardados.'
              : loading
                ? 'Buscando en el área…'
                : `${gyms.length} resultados · ${allGymsCount} en el radio actual`}
          </p>
        </div>

        <div className="px-6 pb-3 flex gap-1">
          <TabButton active={!isFavs} onClick={() => setView('nearby')}>
            Cerca
          </TabButton>
          <TabButton active={isFavs} onClick={() => setView('favs')}>
            Favoritos
            {user && favoriteGyms.length > 0 && (
              <span className="ml-1.5 text-[10px] font-semibold px-1.5 rounded-full bg-accent/20 text-accent">
                {favoriteGyms.length}
              </span>
            )}
          </TabButton>
        </div>

        {!isFavs && (
          <div className="px-6 pb-4 flex items-center gap-2 text-[11px] text-white/50">
            <button
              type="button"
              onClick={() => setZoneOpen(true)}
              className="pill bg-ink-800/70 border border-ink-500/40 hover:border-accent/50 hover:text-white transition"
              title="Cambiar zona"
            >
              <Icon.MapPin className="w-3.5 h-3.5 text-accent-electric" />
              <span className="truncate max-w-[160px]">{zoneLabel}</span>
              <Icon.Sliders className="w-3 h-3 opacity-60" />
            </button>
            <span className="pill bg-ink-800/70 border border-ink-500/40">
              <Icon.Dumbbell className="w-3.5 h-3.5" /> Fitness
            </span>
          </div>
        )}

        {!isFavs && (
          <div className="px-6 pb-4 flex flex-wrap gap-1.5">
            {INTENTS.map((it) => {
              const active = filters.intent === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => toggleIntent(it.id)}
                  className={clsx(
                    'pill text-[11px] font-semibold transition',
                    active
                      ? 'bg-accent text-ink-950 border border-accent'
                      : 'bg-ink-800/70 text-white/75 border border-ink-500/40 hover:border-accent/50 hover:text-white'
                  )}
                >
                  {it.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 pb-7 space-y-3">
          {error && !isFavs && (
            <div className="card p-5 border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}
          {!isFavs && loading && gyms.length === 0 && (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          )}
          {!isFavs && !loading && gyms.length === 0 && !error && (
            <div className="card p-7 text-center text-white/60 text-sm">
              No encontramos gimnasios con esos filtros.
            </div>
          )}

          {isFavs && !user && (
            <div className="card p-7 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-accent/15 text-accent flex items-center justify-center mb-3">
                <Icon.Heart className="w-5 h-5" />
              </div>
              <p className="text-sm text-white/70">Guardá gimnasios para verlos acá.</p>
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="btn-primary !py-2 text-sm mt-4"
              >
                Ingresar
              </button>
            </div>
          )}
          {isFavs && user && favoriteGyms.length === 0 && (
            <div className="card p-7 text-center text-white/60 text-sm">
              Todavía no guardaste ningún gimnasio. Tocá el corazón para agregarlo.
            </div>
          )}

          {list.map((g) => (
            <GymCard key={g.id} gym={g} />
          ))}
        </div>
      </aside>

      {zoneOpen && <ZoneSelectorModal onClose={() => setZoneOpen(false)} />}
    </>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'px-3.5 py-1.5 rounded-full text-xs font-semibold transition flex items-center',
        active
          ? 'bg-accent text-ink-950'
          : 'bg-ink-800/70 text-white/70 border border-ink-500/40 hover:text-white'
      )}
    >
      {children}
    </button>
  );
}

function CardSkeleton() {
  return (
    <div className="card p-5 animate-pulse">
      <div className="h-32 bg-ink-700/60 rounded-xl mb-4" />
      <div className="h-4 w-2/3 bg-ink-700/60 rounded mb-2.5" />
      <div className="h-3 w-1/3 bg-ink-700/60 rounded" />
    </div>
  );
}
