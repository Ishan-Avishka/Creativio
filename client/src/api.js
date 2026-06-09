const API_BASE_URL = import.meta.env.VITE_API_URL || '';

let authToken = null;

export function setToken(token) {
  authToken = token;
  if (token) {
    localStorage.setItem('creativio_token', token);
  } else {
    localStorage.removeItem('creativio_token');
  }
}

export function loadToken() {
  const stored = localStorage.getItem('creativio_token');
  if (stored) {
    authToken = stored;
    return stored;
  }
  return null;
}

export function clearToken() {
  authToken = null;
  localStorage.removeItem('creativio_token');
}

const request = async (path, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers,
    ...options,
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || 'Request failed';
    const code = payload?.error?.code || 'UNKNOWN';
    const err = new Error(message);
    err.code = code;
    err.status = response.status;
    throw err;
  }

  return payload;
};

export const generateBrandNames = (keywords) =>
  request('/api/brand-names/generate', {
    method: 'POST',
    body: JSON.stringify({ keywords }),
  }).then((r) => ({ suggestions: r.suggestions, historyId: r.historyId, keywords: r.keywords }));

export const getHistory = () => request('/api/brand-names/history');
export const deleteHistory = (id) => request(`/api/brand-names/history/${id}`, { method: 'DELETE' });
export const getFavorites = () => request('/api/brand-names/favorites');
export const addFavorite = (favorite) =>
  request('/api/brand-names/favorites', {
    method: 'POST',
    body: JSON.stringify(favorite),
  });
export const deleteFavorite = (id) => request(`/api/brand-names/favorites/${id}`, { method: 'DELETE' });

export const registerUser = (username, password) =>
  request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

export const loginUser = (username, password) =>
  request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

export const verifyToken = () => request('/api/auth/verify');
