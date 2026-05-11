import clsx from 'clsx';
import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';

export default function Toast() {
  const { toast, dismissToast } = useGym();

  if (!toast) return null;

  const isAuth = toast.variant === 'auth';

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] pointer-events-none">
      <div
        key={toast.id}
        role="status"
        className={clsx(
          'pointer-events-auto flex items-center gap-3 pl-4 pr-2 py-2.5 rounded-2xl',
          'bg-ink-800/95 backdrop-blur-xl border shadow-card',
          'animate-fade-up max-w-[92vw]',
          isAuth ? 'border-accent/40' : 'border-ink-500/50'
        )}
      >
        <div
          className={clsx(
            'w-9 h-9 shrink-0 rounded-xl flex items-center justify-center',
            isAuth ? 'bg-accent text-ink-950' : 'bg-ink-700 text-white/80'
          )}
        >
          {isAuth ? <Icon.Bolt className="w-5 h-5" /> : <Icon.Heart className="w-4 h-4" />}
        </div>
        <div className="text-sm text-white/90 pr-1 leading-snug">{toast.message}</div>
        {toast.cta && (
          <button
            type="button"
            onClick={() => {
              toast.cta.onClick?.();
              dismissToast();
            }}
            className="btn-primary !py-1.5 !px-3 text-xs shrink-0"
          >
            {toast.cta.label}
          </button>
        )}
        <button
          type="button"
          onClick={dismissToast}
          className="w-8 h-8 shrink-0 rounded-lg hover:bg-ink-700/70 flex items-center justify-center text-white/60 hover:text-white"
          aria-label="Cerrar"
        >
          <Icon.Close className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
