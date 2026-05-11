import { useState } from 'react';
import { useGym } from '../context/GymContext.jsx';
import { useGoogleMaps } from '../hooks/useGoogleMaps.js';
import { Icon } from './icons.jsx';

const PRESETS = [
  { label: 'Palermo', lat: -34.5889, lng: -58.4298 },
  { label: 'Recoleta', lat: -34.5875, lng: -58.3974 },
  { label: 'Microcentro', lat: -34.6037, lng: -58.3816 },
  { label: 'Belgrano', lat: -34.5622, lng: -58.4560 },
  { label: 'Villa Crespo', lat: -34.5987, lng: -58.4400 },
  { label: 'Caballito', lat: -34.6186, lng: -58.4410 },
];

export default function ZoneSelectorModal({ onClose }) {
  const { flyTo, notify } = useGym();
  const { google } = useGoogleMaps();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const pick = (center, label) => {
    flyTo(center, label);
    onClose();
  };

  const useMyLocation = () => {
    setErr(null);
    if (!navigator.geolocation) {
      setErr('Tu navegador no soporta geolocalización.');
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        pick({ lat: pos.coords.latitude, lng: pos.coords.longitude }, 'Mi ubicación');
      },
      (e) => {
        setBusy(false);
        setErr(e.message || 'No pudimos obtener tu ubicación.');
      },
      { timeout: 6000 }
    );
  };

  const searchAddress = async (e) => {
    e.preventDefault();
    setErr(null);
    const clean = query.trim();
    if (!clean) return;

    if (!google) {
      notify('El buscador de direcciones todavía está cargando.', { ttl: 3500 });
      return;
    }

    setBusy(true);
    try {
      const geocoder = new google.maps.Geocoder();
      const result = await new Promise((resolve, reject) => {
        geocoder.geocode({ address: clean }, (results, status) => {
          if (status === 'OK' && results?.[0]) resolve(results[0]);
          else reject(new Error(status));
        });
      });
      const loc = result.geometry.location;
      pick({ lat: loc.lat(), lng: loc.lng() }, result.formatted_address);
    } catch (e) {
      setErr('No encontramos esa dirección.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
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

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-accent-electric/15 border border-accent-electric/30 text-accent-electric flex items-center justify-center">
            <Icon.MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl tracking-tight">Cambiar zona</h2>
            <p className="text-xs text-white/50 mt-0.5">Elegí dónde querés explorar.</p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={useMyLocation}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-ink-800/70 border border-ink-500/40 hover:border-accent/50 transition text-left disabled:opacity-50"
        >
          <div className="w-9 h-9 rounded-lg bg-accent text-ink-950 flex items-center justify-center">
            <Icon.Target className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold">Usar mi ubicación</div>
            <div className="text-[11px] text-white/50">Vamos a pedir permiso de geolocalización.</div>
          </div>
        </button>

        <form onSubmit={searchAddress} className="mt-4">
          <label className="label">Buscar dirección</label>
          <div className="mt-2 flex gap-2">
            <div className="relative flex-1">
              <Icon.Search className="w-[18px] h-[18px] absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. Av. Corrientes 1200"
                className="input pl-10"
              />
            </div>
            <button
              type="submit"
              disabled={busy || !query.trim()}
              className="btn-primary !px-4 text-sm disabled:opacity-50"
            >
              Buscar
            </button>
          </div>
        </form>

        {err && <div className="mt-3 text-xs text-red-400">{err}</div>}

        <div className="mt-6">
          <div className="label mb-2.5">Atajos</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => pick({ lat: p.lat, lng: p.lng }, p.label)}
                className="pill bg-ink-800 text-white/80 border border-ink-500/40 hover:border-accent/50 hover:text-white transition text-xs"
              >
                <Icon.MapPin className="w-3.5 h-3.5 text-accent-electric" />
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
