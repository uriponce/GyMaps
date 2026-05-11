import { useState } from 'react';
import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';

export default function AuthModal({ onClose }) {
  const { login, register } = useGym();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', display_name: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
      onClose();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="card max-w-sm w-full p-7 animate-fade-up relative"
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
          <div className="w-11 h-11 rounded-xl bg-accent text-ink-950 flex items-center justify-center shadow-glow">
            <Icon.Bolt className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl tracking-tight">
              {mode === 'login' ? 'Entrá a GymMap' : 'Creá tu cuenta'}
            </h2>
            <p className="text-xs text-white/50 mt-0.5">
              {mode === 'login' ? 'Guardá favoritos, dejá reviews.' : 'Aportá datos y sumate a la comunidad.'}
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="label">Nombre</label>
              <input
                className="input mt-1.5"
                value={form.display_name}
                onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
                placeholder="Tu nombre"
              />
            </div>
          )}
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input mt-1.5"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="vos@email.com"
            />
          </div>
          <div>
            <label className="label">Contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              className="input mt-1.5"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          {err && <div className="text-xs text-red-400">{err}</div>}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Procesando…' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-white/50">
          {mode === 'login' ? '¿No tenés cuenta? ' : '¿Ya tenés cuenta? '}
          <button
            type="button"
            className="text-accent font-semibold hover:underline"
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Registrate' : 'Iniciá sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}
