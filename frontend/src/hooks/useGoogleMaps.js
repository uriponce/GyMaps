import { useEffect, useState } from 'react';

const KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY || '';
let loaderPromise = null;

function loadScript() {
  if (loaderPromise) return loaderPromise;
  if (!KEY) {
    loaderPromise = Promise.reject(new Error('missing VITE_GOOGLE_MAPS_KEY'));
    return loaderPromise;
  }
  loaderPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${KEY}&libraries=places&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error('failed to load google maps'));
    document.head.appendChild(script);
  });
  return loaderPromise;
}

export function useGoogleMaps() {
  const [state, setState] = useState({ google: null, error: null, loading: true });
  useEffect(() => {
    let cancelled = false;
    loadScript()
      .then((google) => {
        if (!cancelled) setState({ google, error: null, loading: false });
      })
      .catch((err) => {
        if (!cancelled) setState({ google: null, error: err, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}
