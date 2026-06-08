const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    throw new Error(payload?.message || 'Request failed');
  }

  return payload;
};

export const generateBrandNames = (keywords) =>
  request('/api/brand-names/generate', {
    method: 'POST',
    body: JSON.stringify({ keywords }),
  });

export const getHistory = () => request('/api/brand-names/history');
export const deleteHistory = (id) => request(`/api/brand-names/history/${id}`, { method: 'DELETE' });
export const getFavorites = () => request('/api/brand-names/favorites');
export const addFavorite = (favorite) =>
  request('/api/brand-names/favorites', {
    method: 'POST',
    body: JSON.stringify(favorite),
  });
export const deleteFavorite = (id) => request(`/api/brand-names/favorites/${id}`, { method: 'DELETE' });
