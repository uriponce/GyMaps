// Lightweight inline SVG icons — no dependency on an icon pack.

const base = 'w-[18px] h-[18px]';

export const Icon = {
  Search: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.7" />
      <path d="m20 20-3.2-3.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  Star: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="currentColor" className={p.className || base}>
      <path d="M12 2.8 14.6 8l5.7.8-4.1 4 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.1-4 5.7-.8L12 2.8Z" />
    </svg>
  ),
  Heart: ({ filled, ...p }) => (
    <svg {...p} viewBox="0 0 24 24" className={p.className || base}>
      <path
        d="M12 20.5s-7.5-4.6-7.5-10.2C4.5 7 6.8 5 9.3 5c1.6 0 3 .9 3.7 2 .8-1.1 2.1-2 3.7-2 2.6 0 4.8 2 4.8 5.3 0 5.6-7.5 10.2-7.5 10.2Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  ),
  Close: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  Plus: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  Target: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  Bolt: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="currentColor" className={p.className || base}>
      <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
    </svg>
  ),
  Dumbbell: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <path d="M4 9v6M8 7v10M16 7v10M20 9v6M8 12h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  Users: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <circle cx="9" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M2.8 19c.7-3.1 3.3-4.7 6.2-4.7s5.5 1.6 6.2 4.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="17" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M15.5 14.4c2.5.2 4.5 1.6 5.2 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  MapPin: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <path d="M12 21s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12Z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  ),
  Sliders: (p) => (
    <svg {...p} viewBox="0 0 24 24" fill="none" className={p.className || base}>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="6" r="1.8" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="10" cy="12" r="1.8" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18" cy="18" r="1.8" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  ),
};
