import { useState } from 'react';
import { useGym } from '../context/GymContext.jsx';
import { Icon } from './icons.jsx';

export default function ReviewSection({ gym }) {
  const { user, addReview } = useGym();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setErr('Iniciá sesión para dejar una review.');
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      await addReview({ gym_id: gym.id, rating, comment: comment.trim() || undefined });
      setComment('');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="card p-4 space-y-3">
        <div>
          <div className="label mb-1.5">Tu puntaje</div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={n <= rating ? 'text-accent' : 'text-white/25 hover:text-white/50'}
              >
                <Icon.Star className="w-6 h-6" />
              </button>
            ))}
          </div>
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="¿Cómo fue tu experiencia?"
          className="input resize-none"
        />
        {err && <div className="text-xs text-red-400">{err}</div>}
        <div className="flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary !py-2 text-sm">
            {busy ? 'Publicando…' : 'Publicar review'}
          </button>
        </div>
      </form>

      {gym.reviews?.length > 0 ? (
        <ul className="space-y-3">
          {gym.reviews.map((r) => (
            <li key={r.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-sm">{r.user_name}</div>
                <div className="flex items-center gap-0.5 text-accent">
                  {[...Array(5)].map((_, i) => (
                    <Icon.Star
                      key={i}
                      className={'w-3.5 h-3.5 ' + (i < r.rating ? '' : 'text-white/15')}
                    />
                  ))}
                </div>
              </div>
              {r.comment && (
                <p className="text-sm text-white/80 mt-1.5 leading-relaxed">{r.comment}</p>
              )}
              <div className="text-[11px] text-white/35 mt-2">
                {new Date(r.created_at).toLocaleDateString()}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-white/50 italic">Todavía no hay reviews. Sé el primero.</p>
      )}
    </div>
  );
}
