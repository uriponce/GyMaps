import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, loadAuthToken, setAuthToken } from '../api/client.js';
import { analyzeGym, INTENT_MATCHERS } from '../utils/scoring.js';

const GymContext = createContext(null);

const DEFAULT_CENTER = { lat: -34.5989, lng: -58.3808 }; // Buenos Aires
const DEFAULT_RADIUS = 3500;

export function GymProvider({ children }) {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [centerToken, setCenterToken] = useState(0); // increments on explicit "fly to" requests
  const [zoneLabel, setZoneLabel] = useState('Zona actual');

  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedGym, setSelectedGym] = useState(null);

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ minRating: 0, price: 'all', activity: 'all', intent: 'all' });

  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState(new Set());
  const [favoriteGyms, setFavoriteGyms] = useState([]);

  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState(null); // { id, message, cta?, variant?, key }

  const fetchSeq = useRef(0);
  const toastTimerRef = useRef(null);

  const notify = useCallback((message, opts = {}) => {
    clearTimeout(toastTimerRef.current);
    const id = Date.now() + Math.random();
    setToast({ id, message, cta: opts.cta, variant: opts.variant || 'info' });
    const ttl = opts.ttl ?? 5000;
    if (ttl > 0) {
      toastTimerRef.current = setTimeout(() => {
        setToast((t) => (t && t.id === id ? null : t));
      }, ttl);
    }
  }, []);

  const dismissToast = useCallback(() => {
    clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const promptAuth = useCallback(
    (message = 'Iniciá sesión para continuar.') => {
      notify(message, {
        variant: 'auth',
        cta: { label: 'Ingresar', onClick: () => setAuthOpen(true) },
      });
    },
    [notify]
  );

  const flyTo = useCallback((c, label) => {
    setCenter({ lat: c.lat, lng: c.lng });
    if (label !== undefined) setZoneLabel(label);
    setCenterToken((t) => t + 1);
  }, []);

  // Boot: restore auth, ask for geolocation, initial fetch.
  useEffect(() => {
    const token = loadAuthToken();
    if (token) {
      api.me().then(({ user }) => setUser(user)).catch(() => setAuthToken(null));
      api.listFavorites().then(({ favorites }) => {
        setFavorites(new Set(favorites.map((f) => f.gym_id)));
      }).catch(() => {});
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setZoneLabel('Mi ubicación');
          setCenterToken((t) => t + 1);
        },
        () => {},
        { timeout: 4000 }
      );
    }
  }, []);

  const loadGyms = useCallback(async ({ lat, lng, radius: r }) => {
    const seq = ++fetchSeq.current;
    setLoading(true);
    setError(null);
    try {
      const { gyms } = await api.listGyms({ lat, lng, radius: r });
      if (seq === fetchSeq.current) setGyms(gyms);
    } catch (err) {
      if (seq === fetchSeq.current) setError(err.message || 'error');
    } finally {
      if (seq === fetchSeq.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGyms({ lat: center.lat, lng: center.lng, radius });
  }, [center.lat, center.lng, radius, loadGyms]);

  const filteredGyms = useMemo(() => {
    const q = search.trim().toLowerCase();
    const intentMatch = INTENT_MATCHERS[filters.intent];
    return gyms.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q) && !(g.address || '').toLowerCase().includes(q)) {
        return false;
      }
      if (filters.minRating && (g.rating || 0) < filters.minRating) return false;
      if (filters.price !== 'all') {
        const priceLabel = (g.price?.label || '').toLowerCase();
        if (filters.price === 'low' && !/(\$|low|bajo|econom)/i.test(priceLabel)) return false;
        if (filters.price === 'mid' && !/(\$\$|mid|medio)/i.test(priceLabel)) return false;
        if (filters.price === 'high' && !/(\$\$\$|high|alto|premium)/i.test(priceLabel)) return false;
      }
      if (filters.activity !== 'all') {
        const matches = (g.activities || []).some((a) =>
          a.label.toLowerCase().includes(filters.activity)
        );
        if (!matches) return false;
      }
      if (intentMatch && !intentMatch(g, analyzeGym(g))) return false;
      return true;
    });
  }, [gyms, search, filters]);

  const selectGym = useCallback(async (id) => {
    setSelectedId(id);
    if (!id) {
      setSelectedGym(null);
      return;
    }
    const inNearby = gyms.find((g) => g.id === id);
    const inFavs = favoriteGyms.find((g) => g.id === id);
    const seed = inNearby || inFavs;
    if (seed) setSelectedGym(seed);
    // If the user picked a gym we don't have on the map yet (e.g. a favorite
    // outside the current radius), fly to it so the marker shows up.
    if (!inNearby && inFavs) {
      flyTo({ lat: inFavs.lat, lng: inFavs.lng });
    }
    try {
      const { gym } = await api.getGym(id);
      setSelectedGym(gym);
    } catch (err) {
      console.error('getGym', err);
    }
  }, [gyms, favoriteGyms, flyTo]);

  const loadFavoriteGyms = useCallback(async () => {
    try {
      const { gyms } = await api.listFavoriteGyms();
      setFavoriteGyms(gyms || []);
    } catch {
      setFavoriteGyms([]);
    }
  }, []);

  const loginWithCreds = useCallback(async ({ email, password }) => {
    const { token, user } = await api.login({ email, password });
    setAuthToken(token);
    setUser(user);
    const { favorites } = await api.listFavorites();
    setFavorites(new Set(favorites.map((f) => f.gym_id)));
    await loadFavoriteGyms();
  }, [loadFavoriteGyms]);

  const registerWithCreds = useCallback(async ({ email, password, display_name }) => {
    const { token, user } = await api.register({ email, password, display_name });
    setAuthToken(token);
    setUser(user);
    setFavorites(new Set());
    setFavoriteGyms([]);
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setFavorites(new Set());
    setFavoriteGyms([]);
  }, []);

  const toggleFavorite = useCallback(async (gymId) => {
    if (!user) {
      promptAuth('Iniciá sesión para guardar favoritos.');
      return { requiresAuth: true };
    }
    const { favorited } = await api.toggleFavorite({ gym_id: gymId });
    setFavorites((prev) => {
      const next = new Set(prev);
      if (favorited) next.add(gymId);
      else next.delete(gymId);
      return next;
    });
    setFavoriteGyms((prev) => {
      if (favorited) {
        if (prev.some((g) => g.id === gymId)) return prev;
        const fromList = gyms.find((g) => g.id === gymId);
        return fromList ? [fromList, ...prev] : prev;
      }
      return prev.filter((g) => g.id !== gymId);
    });
    return { favorited };
  }, [user, gyms, promptAuth]);

  const addReview = useCallback(async ({ gym_id, rating, comment }) => {
    await api.addReview({ gym_id, rating, comment });
    await selectGym(gym_id);
    await loadGyms({ lat: center.lat, lng: center.lng, radius });
  }, [selectGym, loadGyms, center.lat, center.lng, radius]);

  const addContribution = useCallback(async ({ gym_id, field, value }) => {
    await api.addContribution({ gym_id, field, value });
    await selectGym(gym_id);
    await loadGyms({ lat: center.lat, lng: center.lng, radius });
  }, [selectGym, loadGyms, center.lat, center.lng, radius]);

  // Re-fetch favorite gyms whenever auth changes.
  useEffect(() => {
    if (user) loadFavoriteGyms();
    else setFavoriteGyms([]);
  }, [user, loadFavoriteGyms]);

  const value = {
    center, setCenter,
    radius, setRadius,
    centerToken, flyTo,
    zoneLabel, setZoneLabel,
    gyms: filteredGyms,
    allGymsCount: gyms.length,
    loading, error,
    hoveredId, setHoveredId,
    selectedId, selectedGym, selectGym,
    search, setSearch,
    filters, setFilters,
    user, login: loginWithCreds, register: registerWithCreds, logout,
    favorites, favoriteGyms, toggleFavorite, loadFavoriteGyms,
    addReview, addContribution,
    authOpen, setAuthOpen,
    toast, notify, dismissToast, promptAuth,
    refresh: () => loadGyms({ lat: center.lat, lng: center.lng, radius }),
  };

  return <GymContext.Provider value={value}>{children}</GymContext.Provider>;
}

export function useGym() {
  const ctx = useContext(GymContext);
  if (!ctx) throw new Error('useGym must be inside GymProvider');
  return ctx;
}
