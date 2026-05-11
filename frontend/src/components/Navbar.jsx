import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';
import { useState } from 'react';
import AppInfoModal from './AppInfoModal.jsx';

export default function Navbar() {
  const {
    search, setSearch, filters, setFilters,
    user, logout, gyms, allGymsCount, setAuthOpen,
  } = useGym();
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <header className="h-20 shrink-0 flex items-center gap-5 px-6 border-b border-ink-600/60 bg-ink-900/60 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          className="flex items-center gap-3 pr-5 mr-1 border-r border-ink-600/60 rounded-lg hover:bg-ink-800/40 transition py-1.5 pl-1.5 focus:outline-none focus:ring-2 focus:ring-accent/40"
          aria-label="Abrir información de la app"
        >
          <div className="w-10 h-10 rounded-xl bg-accent text-ink-950 flex items-center justify-center shadow-glow">
            <Icon.Bolt className="w-5 h-5" />
          </div>
          <div className="leading-tight text-left">
            <div className="font-display font-bold text-[17px] tracking-tight">GymMap</div>
            <div className="text-[11px] text-white/40 -mt-0.5">descubrí tu próximo gym</div>
          </div>
        </button>

        <div className="relative flex-1 max-w-xl">
          <Icon.Search className="w-[18px] h-[18px] absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, dirección o actividad…"
            className="input pl-10 bg-ink-800/70"
          />
        </div>

        <div className="hidden md:flex items-center gap-3">
          <FilterSelect
            label="Precio"
            value={filters.price}
            onChange={(v) => setFilters((f) => ({ ...f, price: v }))}
            options={[
              ['all', 'Todos'],
              ['low', '$'],
              ['mid', '$$'],
              ['high', '$$$'],
            ]}
          />
          <FilterSelect
            label="Actividad"
            value={filters.activity}
            onChange={(v) => setFilters((f) => ({ ...f, activity: v }))}
            options={[
              ['all', 'Todas'],
              ['crossfit', 'CrossFit'],
              ['musculación', 'Musculación'],
              ['yoga', 'Yoga'],
              ['funcional', 'Funcional'],
              ['running', 'Running'],
            ]}
          />
          <FilterSelect
            label="Rating"
            value={String(filters.minRating)}
            onChange={(v) => setFilters((f) => ({ ...f, minRating: Number(v) }))}
            options={[
              ['0', 'Cualquiera'],
              ['3', '≥ 3★'],
              ['4', '≥ 4★'],
              ['4.5', '≥ 4.5★'],
            ]}
          />
        </div>

        <div className="ml-auto flex items-center gap-4">
          <div className="hidden lg:block text-right leading-tight">
            <div className="text-sm font-semibold">{gyms.length} de {allGymsCount}</div>
            <div className="text-[11px] text-white/40">gimnasios en el área</div>
          </div>
          {user ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                className="w-10 h-10 rounded-full bg-accent-electric/20 border border-accent-electric/40 text-accent-electric flex items-center justify-center font-semibold text-sm hover:bg-accent-electric/30 transition"
                aria-label="Ver perfil"
              >
                {(user.display_name || user.email).slice(0, 1).toUpperCase()}
              </button>
              <button
                type="button"
                onClick={logout}
                className="btn-ghost !py-1.5 text-xs"
              >
                Salir
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="btn-primary !py-2 text-sm"
            >
              Ingresar
            </button>
          )}
        </div>
      </header>

      {/* Info modal rendered OUTSIDE the header — header's backdrop-blur creates
          a containing block that would otherwise break `position: fixed` children.
          AuthModal lives at the App level for the same reason. */}
      {infoOpen && <AppInfoModal onClose={() => setInfoOpen(false)} />}
    </>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="flex items-center gap-2 text-xs text-white/60">
      <span className="text-[11px] uppercase tracking-wider text-white/40">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-ink-800/70 border border-ink-500/50 text-white text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-accent/50"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}
