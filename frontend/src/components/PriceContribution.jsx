import { useState } from 'react';
import { useGym } from '../context/GymContext.jsx';
import { sourceBadge } from '../utils/format.js';

// Focused price ask — one input, straight to the contribution endpoint.
// Lives alongside AddDataForm; that one still supports all four fields.
export default function PriceContribution({ gym }) {
  const { user, addContribution, promptAuth } = useGym();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState(null);

  const priceSource = gym?.price?.source;
  const priceLabel = gym?.price?.label;
  const priceCount = gym?.price?.count || 0;
  const badge = sourceBadge(priceSource);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    setOk(false);
    if (!user) return promptAuth('Iniciá sesión para aportar el precio.');
    const clean = value.trim();
    if (!clean) return setErr('Ingresá un valor.');
    setBusy(true);
    try {
      await addContribution({ gym_id: gym.id, field: 'price', value: clean });
      setValue('');
      setOk(true);
      setTimeout(() => setOk(false), 2500);
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="card p-4 space-y-3">
      <div>
        <h4 className="font-semibold text-[15px] leading-snug">
          ¿Sabés cuánto cuesta este gimnasio?
        </h4>
        <p className="text-[12px] text-white/55 mt-1">
          Actualmente: <span className="text-white/80 font-medium">{priceLabel}</span>
          {priceCount > 0 && (
            <span className="text-white/40"> · {priceCount} aporte{priceCount === 1 ? '' : 's'}</span>
          )}
          <span className={'block mt-0.5 text-[11px] uppercase tracking-wider ' + badge.cls}>
            {badge.text}
          </span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-white/50 text-sm">$</span>
        <input
          className="input !py-2 text-sm"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ej. 18000"
          inputMode="numeric"
        />
        <button
          type="submit"
          disabled={busy}
          className="btn-primary !py-2 !px-4 text-sm shrink-0"
        >
          {busy ? '…' : 'Aportar'}
        </button>
      </div>

      {err && <div className="text-xs text-red-400">{err}</div>}
      {ok && (
        <div className="text-xs text-accent">
          ¡Gracias! Se promedia con los otros aportes.
        </div>
      )}
    </form>
  );
}
