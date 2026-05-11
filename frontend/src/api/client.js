const BASE = import.meta.env.VITE_API_BASE || '/api';

let authToken = null;
export function setAuthToken(token) {
  authToken = token;
  if (token) localStorage.setItem('gymmap.token', token);
  else localStorage.removeItem('gymmap.token');
}
export function loadAuthToken() {
  authToken = localStorage.getItem('gymmap.token');
  return authToken;
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  listGyms: ({ lat, lng, radius = 3000 }) =>
    request(`/gyms?lat=${lat}&lng=${lng}&radius=${radius}`),
  getGym: (id) => request(`/gyms/${id}`),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me', { auth: true }),
  addReview: (body) => request('/reviews', { method: 'POST', body, auth: true }),
  addContribution: (body) => request('/contributions', { method: 'POST', body, auth: true }),
  toggleFavorite: (body) => request('/favorites', { method: 'POST', body, auth: true }),
  listFavorites: () => request('/favorites', { auth: true }),
  listFavoriteGyms: () => request('/favorites/gyms', { auth: true }),
};
