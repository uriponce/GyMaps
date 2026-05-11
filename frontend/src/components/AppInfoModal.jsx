import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';

export default function AppInfoModal({ onClose }) {
  const { user, allGymsCount } = useGym();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="card max-w-md w-full p-7 animate-fade-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-ink-800 hover:bg-ink-700 flex items-center justify-center"
          aria-label="Cerrar"
        >
          <Icon.Close className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-xl bg-accent text-ink-950 flex items-center justify-center shadow-glow">
            <Icon.Bolt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl tracking-tight leading-tight">GymMap</h2>
            <p className="text-xs text-white/50 mt-0.5">Descubrí tu próximo gym · hecho por la comunidad</p>
          </div>
        </div>

        {user && (
          <section className="mb-6">
            <h3 className="label mb-2.5">Tu cuenta</h3>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-ink-800/70 border border-ink-500/40">
              <div className="w-11 h-11 rounded-full bg-accent-electric/20 border border-accent-electric/40 text-accent-electric flex items-center justify-center font-semibold">
                {(user.display_name || user.email).slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-semibold truncate">{user.display_name || user.email.split('@')[0]}</div>
                <div className="text-xs text-white/50 truncate">{user.email}</div>
              </div>
            </div>
          </section>
        )}

        <section className="mb-6">
          <h3 className="label mb-2.5">Cómo funciona</h3>
          <ul className="space-y-2.5 text-sm text-white/75 leading-relaxed">
            <li className="flex gap-2.5">
              <Icon.MapPin className="w-4 h-4 mt-0.5 text-accent shrink-0" />
              <span>Explorá gimnasios cerca tuyo en el mapa.</span>
            </li>
            <li className="flex gap-2.5">
              <Icon.Star className="w-4 h-4 mt-0.5 text-accent shrink-0" />
              <span>Dejá reviews y guardá tus favoritos.</span>
            </li>
            <li className="flex gap-2.5">
              <Icon.Dumbbell className="w-4 h-4 mt-0.5 text-accent shrink-0" />
              <span>Aportá datos (precios, actividades, beneficios) para sumar a la comunidad.</span>
            </li>
          </ul>
        </section>

        <section>
          <h3 className="label mb-2.5">Estado</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-ink-800/70 border border-ink-500/40">
              <div className="text-[11px] uppercase tracking-wider text-white/40">Gimnasios</div>
              <div className="font-display font-bold text-2xl mt-0.5">{allGymsCount}</div>
              <div className="text-[11px] text-white/50">en el radio actual</div>
            </div>
            <div className="p-3.5 rounded-xl bg-ink-800/70 border border-ink-500/40">
              <div className="text-[11px] uppercase tracking-wider text-white/40">Fuente</div>
              <div className="font-display font-bold text-base mt-0.5 truncate">Google Places</div>
              <div className="text-[11px] text-white/50">+ aportes de usuarios</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
