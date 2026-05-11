import { useEffect, useMemo, useRef, useState } from 'react';
import { useGym } from '../context/GymContext.jsx';
import { useGoogleMaps } from '../hooks/useGoogleMaps.js';
import { darkMapStyle } from '../utils/mapStyle.js';
import { Icon } from './icons.jsx';

export default function MapView() {
  const { google, loading, error } = useGoogleMaps();
  const {
    center, setCenter, centerToken, flyTo,
    gyms, favoriteGyms, hoveredId, selectedId, setHoveredId, selectGym,
    loading: dataLoading,
  } = useGym();
  const centerRef = useRef(center);
  useEffect(() => { centerRef.current = center; }, [center]);
  const [mapMoved, setMapMoved] = useState(false);

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map()); // id -> marker
  const moveTimerRef = useRef(null);
  const gymsIndexRef = useRef(new Map()); // id -> gym (for lookups without re-running effects)

  useEffect(() => {
    const idx = new Map();
    for (const g of gyms) idx.set(g.id, g);
    for (const g of favoriteGyms) if (!idx.has(g.id)) idx.set(g.id, g);
    gymsIndexRef.current = idx;
  }, [gyms, favoriteGyms]);

  // Init map once. Uses the initial `center` only — later center changes must not re-run this.
  useEffect(() => {
    if (!google || !containerRef.current || mapRef.current) return;
    mapRef.current = new google.maps.Map(containerRef.current, {
      center,
      zoom: 14,
      styles: darkMapStyle,
      disableDefaultUI: true,
      zoomControl: true,
      backgroundColor: '#07080b',
    });

    mapRef.current.addListener('idle', () => {
      const c = mapRef.current.getCenter();
      if (!c) return;
      const lat = c.lat();
      const lng = c.lng();
      // Debounce map-driven center updates.
      clearTimeout(moveTimerRef.current);
      moveTimerRef.current = setTimeout(() => {
        setCenter((prev) => {
          const distSq = (prev.lat - lat) ** 2 + (prev.lng - lng) ** 2;
          // ~100m threshold (rough)
          if (distSq < 1e-6) return prev;
          return { lat, lng };
        });
      }, 450);
    });

    // Show the "Buscar en esta zona" button only after the user actually moves
    // the map — not on every programmatic pan (selection / flyTo).
    mapRef.current.addListener('dragend', () => setMapMoved(true));
    mapRef.current.addListener('zoom_changed', () => setMapMoved(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [google]);

  // Sync markers with gyms list.
  useEffect(() => {
    if (!google || !mapRef.current) return;
    const map = mapRef.current;
    const wanted = new Set(gyms.map((g) => g.id));

    // remove stale markers
    for (const [id, marker] of markersRef.current) {
      if (!wanted.has(id)) {
        marker.setMap(null);
        markersRef.current.delete(id);
      }
    }

    // add new
    for (const gym of gyms) {
      if (markersRef.current.has(gym.id)) continue;
      const marker = new google.maps.Marker({
        position: { lat: gym.lat, lng: gym.lng },
        map,
        icon: pinIcon(google, false, false),
        title: gym.name,
        optimized: true,
      });
      marker.addListener('click', () => selectGym(gym.id));
      marker.addListener('mouseover', () => setHoveredId(gym.id));
      marker.addListener('mouseout', () => setHoveredId(null));
      markersRef.current.set(gym.id, marker);
    }
  }, [google, gyms, selectGym, setHoveredId]);

  // Highlight hovered / selected marker.
  useEffect(() => {
    if (!google) return;
    for (const [id, marker] of markersRef.current) {
      const highlighted = id === hoveredId || id === selectedId;
      marker.setIcon(pinIcon(google, highlighted, id === selectedId));
      marker.setZIndex(highlighted ? 999 : 1);
    }
  }, [google, hoveredId, selectedId]);

  // Center the map ONLY when selection changes — not on every gyms update.
  // Reading gyms via a ref keeps this effect from re-firing on data refreshes.
  useEffect(() => {
    if (!google || !mapRef.current || !selectedId) return;
    const gym = gymsIndexRef.current.get(selectedId);
    if (!gym) return;
    mapRef.current.panTo({ lat: gym.lat, lng: gym.lng });
  }, [google, selectedId]);

  // Explicit "fly-to" requests (zone selector, "my location" button).
  useEffect(() => {
    if (!google || !mapRef.current || !centerToken) return;
    mapRef.current.panTo(centerRef.current);
    mapRef.current.setZoom(14);
  }, [google, centerToken]);

  const banner = useMemo(() => {
    if (error) return `Google Maps no disponible — ${error.message}. Agregá VITE_GOOGLE_MAPS_KEY al .env.`;
    if (loading) return 'Cargando mapa…';
    return null;
  }, [error, loading]);

  // Clear the "search here" pill once a fresh fetch lands.
  const prevLoadingRef = useRef(dataLoading);
  useEffect(() => {
    if (prevLoadingRef.current && !dataLoading) setMapMoved(false);
    prevLoadingRef.current = dataLoading;
  }, [dataLoading]);

  const searchHere = () => {
    if (!mapRef.current) return;
    const c = mapRef.current.getCenter();
    if (!c) return;
    clearTimeout(moveTimerRef.current);
    setCenter({ lat: c.lat(), lng: c.lng() });
    setMapMoved(false);
  };

  return (
    <div className="relative flex-1 h-full">
      <div ref={containerRef} className="absolute inset-0" />

      {banner && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="card p-4 text-sm text-white/70 pointer-events-auto">{banner}</div>
        </div>
      )}

      {/* "Search in this area" — surfaces after the user moves the map. */}
      {mapMoved && !error && (
        <button
          type="button"
          onClick={searchHere}
          className="absolute top-5 left-1/2 -translate-x-1/2 pill !py-2 !px-4 text-[13px] font-semibold
                     bg-ink-950/90 text-white border border-ink-500/60 shadow-card
                     hover:border-accent/70 hover:text-accent transition backdrop-blur-md
                     animate-fade-up"
        >
          {dataLoading ? (
            <>
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Buscando…
            </>
          ) : (
            <>
              <Icon.Search className="w-4 h-4" />
              Buscar en esta zona
            </>
          )}
        </button>
      )}

      {/* Floating controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          type="button"
          className="btn-ghost !p-2.5 !rounded-xl"
          title="Centrar en mi ubicación"
          onClick={() => {
            if (!navigator.geolocation) return;
            navigator.geolocation.getCurrentPosition((pos) => {
              flyTo({ lat: pos.coords.latitude, lng: pos.coords.longitude }, 'Mi ubicación');
            });
          }}
        >
          <Icon.Target className="w-5 h-5" />
        </button>
      </div>

      {!error && !loading && gyms.length > 0 && !mapMoved && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 card px-4 py-2 text-[12px] text-white/60">
          {gyms.length} gimnasios visibles · arrastrá para explorar
        </div>
      )}
    </div>
  );
}

function pinIcon(google, highlighted, selected) {
  const fill = selected ? '#F5D90A' : highlighted ? '#2F7DFD' : '#11141b';
  const stroke = selected ? '#F5D90A' : highlighted ? '#2F7DFD' : '#F5D90A';
  const textColor = selected ? '#0b0d12' : '#F5D90A';
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="44" height="52" viewBox="0 0 44 52">
      <defs><filter id="s" x="-30%" y="-10%" width="160%" height="160%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.45"/></filter></defs>
      <path filter="url(#s)" d="M22 2c10 0 18 7.8 18 17.3 0 12-18 30.7-18 30.7S4 31.3 4 19.3C4 9.8 12 2 22 2Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <path d="M14 20v6M18 18v10M26 18v10M30 20v6M18 23h8" stroke="${textColor}" stroke-width="2" stroke-linecap="round" fill="none"/>
    </svg>`);
  return {
    url: `data:image/svg+xml;charset=UTF-8,${svg}`,
    scaledSize: new google.maps.Size(44, 52),
    anchor: new google.maps.Point(22, 50),
  };
}
