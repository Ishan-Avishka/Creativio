import { useEffect, useState, useCallback } from 'react';
import {
  addFavorite,
  clearToken,
  deleteFavorite,
  deleteHistory,
  generateBrandNames,
  getFavorites,
  getHistory,
  loadToken,
  loginUser,
  registerUser,
  setToken,
  verifyToken,
} from '../api.js';

const emptyForm = { keywords: '' };

export default function useBrandGenerator() {
  const [form, setForm] = useState(emptyForm);
  const [suggestions, setSuggestions] = useState([]);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hydrating, setHydrating] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);
  const [lastKeywords, setLastKeywords] = useState('');
  const [historyFilter, setHistoryFilter] = useState('');

  const token = loadToken();

  useEffect(() => {
    if (token) {
      verifyToken()
        .then((data) => {
          setUser(data.user);
          setToken(token);
        })
        .catch(() => {
          clearToken();
        });
    }
  }, []);

  const hydrate = useCallback(async () => {
    try {
      const [h, f] = await Promise.all([getHistory(), getFavorites()]);
      setHistory(h);
      setFavorites(f);
    } catch {
      // silent
    } finally {
      setHydrating(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate, user]);

  const refreshCollections = useCallback(async () => {
    try {
      const [h, f] = await Promise.all([getHistory(), getFavorites()]);
      setHistory(h);
      setFavorites(f);
    } catch {
      // silent
    }
  }, []);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleGenerate = useCallback(
    async (event) => {
      if (event?.preventDefault) event.preventDefault();
      setError('');
      setMessage('Generating names...');
      setLoading(true);

      try {
        const result = await generateBrandNames(form.keywords);
        setSuggestions(result.suggestions);
        setLastKeywords(form.keywords);
        setMessage(`Created ${result.suggestions.length} brand name suggestions.`);
        await refreshCollections().catch(() => {});
      } catch (err) {
        setError(err.message);
        setMessage('');
      } finally {
        setLoading(false);
      }
    },
    [form.keywords, refreshCollections]
  );

  const handleRegenerate = useCallback(
    async (keywordString) => {
      setForm({ keywords: keywordString });
      setError('');
      setMessage('Regenerating...');
      setLoading(true);

      try {
        const result = await generateBrandNames(keywordString);
        setSuggestions(result.suggestions);
        setLastKeywords(keywordString);
        setMessage(`Regenerated ${result.suggestions.length} brand name suggestions.`);
        await refreshCollections().catch(() => {});
      } catch (err) {
        setError(err.message);
        setMessage('');
      } finally {
        setLoading(false);
      }
    },
    [refreshCollections]
  );

  const handleSaveFavorite = useCallback(
    async (suggestion, sourceHistoryId) => {
      try {
        const saved = await addFavorite({
          name: suggestion.name,
          keywords: lastKeywords,
          sourceHistoryId,
        });
        setFavorites((prev) => [saved, ...prev]);
        setMessage(`${suggestion.name} saved to favorites.`);
      } catch (err) {
        setError(err.message);
      }
    },
    [lastKeywords]
  );

  const handleDeleteHistory = useCallback(
    async (id) => {
      try {
        await deleteHistory(id);
        await refreshCollections();
      } catch (err) {
        setError(err.message);
      }
    },
    [refreshCollections]
  );

  const handleDeleteFavorite = useCallback(
    async (id, name) => {
      try {
        await deleteFavorite(id);
        setFavorites((prev) => prev.filter((item) => item._id !== id));
        setMessage(`${name} removed from favorites.`);
      } catch (err) {
        setError(err.message);
      }
    },
    []
  );

  const handleLogin = useCallback(async (username, password) => {
    const data = await loginUser(username, password);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const handleRegister = useCallback(async (username, password) => {
    const data = await registerUser(username, password);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const handleLogout = useCallback(() => {
    clearToken();
    setUser(null);
    setForm(emptyForm);
    setSuggestions([]);
    setHistory([]);
    setFavorites([]);
    setMessage('Logged out.');
  }, []);

  const handleCopyName = useCallback(async (name) => {
    try {
      await navigator.clipboard.writeText(name);
      setMessage(`Copied ${name} to clipboard.`);
    } catch {
      setError('Failed to copy to clipboard');
    }
  }, []);

  const clearMessage = useCallback(() => setMessage(''), []);
  const clearError = useCallback(() => setError(''), []);

  const filteredHistory = historyFilter
    ? history.filter((item) =>
        item.keywordString?.toLowerCase().includes(historyFilter.toLowerCase())
      )
    : history;

  const savedNameSet = new Set(favorites.map((f) => f.name?.toLowerCase()));

  return {
    form,
    setForm,
    suggestions,
    history: filteredHistory,
    allHistory: history,
    favorites,
    loading,
    hydrating,
    error,
    message,
    user,
    lastKeywords,
    historyFilter,
    savedNameSet,
    handleChange,
    handleGenerate,
    handleRegenerate,
    handleSaveFavorite,
    handleDeleteHistory,
    handleDeleteFavorite,
    handleLogin,
    handleRegister,
    handleLogout,
    handleCopyName,
    setHistoryFilter,
    clearMessage,
    clearError,
    setError,
    refreshCollections,
  };
}
