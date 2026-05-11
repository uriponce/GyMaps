import { useState } from 'react';
import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';

const FIELDS = [
  { key: 'price', label: 'Precio', placeholder: 'Ej. $$ · $18.000 / mes', hint: 'Aportá lo que pagás o viste.' },
  { key: 'activities', label: 'Actividades', placeholder: 'CrossFit, Funcional, Yoga', hint: 'Separalas por coma.' },
  { key: 'benefits', label: 'Beneficios', placeholder: 'Sauna, Nutricionista, Estacionamiento', hint: 'Separalas por coma.' },
  { key: 'description', label: 'Descripción', placeholder: 'Ambiente, equipamiento, clases, instructores…', hint: 'Contá cómo es el lugar.' },
];

export default function AddDataForm({ gym }) {
  const { user, addContribution } = useGym();
  const [field, setField] = useState('price');
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    setOk(false);
    if (!user) return setErr('Iniciá sesión para aportar datos.');
    const clean = value.trim();
    if (!clean) return setErr('Ingresá un valor.');

    let payloadValue = clean;
    if (field === 'activities' || field === 'benefits') {
      payloadValue = clean.split(',').map((s) => s.trim()).filter(Boolean);
      if (payloadValue.length === 0) return setErr('Ingresá al menos un ítem.');
    }

    setBusy(true);
    try {
      await addContribution({ gym_id: gym.id, field, value: payloadValue });
      setValue('');
      setOk(true);
      setTimeout(() => setOk(false), 2500);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const current = FIELDS.find((f) => f.key === field);

  return (
    <form onSubmit={onSubmit} className="card p-4 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {FIELDS.map((f) => (
          <button
            type="button"
            key={f.key}
            onClick={() => setField(f.key)}
            className={
              'pill text-[12px] font-medium transition ' +
              (field === f.key
                ? 'bg-accent text-ink-950'
                : 'bg-ink-700/70 text-white/70 hover:bg-ink-600/80 border border-ink-500/40')
            }
          >
            {f.label}
          </button>
        ))}
      </div>

      <div>
        <label className="label">{current.label}</label>
        <input
          className="input mt-1.5"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={current.placeholder}
        />
        <p className="text-[11px] text-white/40 mt-1.5">{current.hint}</p>
      </div>

      {err && <div className="text-xs text-red-400">{err}</div>}
      {ok && (
        <div className="text-xs text-accent flex items-center gap-1.5">
          <Icon.Plus className="w-4 h-4" /> ¡Gracias! Tu aporte ya está contabilizado.
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] text-white/40">
          No sobrescribimos datos. Se promedia automáticamente.
        </p>
        <button type="submit" disabled={busy} className="btn-primary !py-2 text-sm">
          {busy ? 'Enviando…' : 'Aportar'}
        </button>
      </div>
    </form>
  );
}
