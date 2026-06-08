import { useEffect, useState } from 'react';
import {
  addFavorite,
  deleteFavorite,
  deleteHistory,
  generateBrandNames,
  getFavorites,
  getHistory,
} from './api.js';

const emptyFormState = {
  keywords: '',
};

const App = () => {
  const [form, setForm] = useState(emptyFormState);
  const [suggestions, setSuggestions] = useState([]);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hydrating, setHydrating] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('Start with 2 to 4 keywords and generate a batch of names.');
  const [savedNameSet, setSavedNameSet] = useState(new Set());
  const [lastHistoryId, setLastHistoryId] = useState(null);

  useEffect(() => {
    const hydrate = async () => {
      try {
        const [historyData, favoriteData] = await Promise.all([getHistory(), getFavorites()]);
        setHistory(historyData);
        setFavorites(favoriteData);
        setSavedNameSet(new Set(favoriteData.map((item) => item.name.toLowerCase())));
      } catch (loadError) {
        setMessage('Connect MongoDB to view saved history and favorites.');
      } finally {
        setHydrating(false);
      }
    };

    hydrate();
  }, []);

  const refreshCollections = async () => {
    const [historyData, favoriteData] = await Promise.all([getHistory(), getFavorites()]);
    setHistory(historyData);
    setFavorites(favoriteData);
    setSavedNameSet(new Set(favoriteData.map((item) => item.name.toLowerCase())));
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleGenerate = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('Generating names...');
    setLoading(true);

    try {
      const result = await generateBrandNames(form.keywords);
      setSuggestions(result.suggestions);
      setLastHistoryId(result.historyId);
      setMessage(`Created ${result.suggestions.length} brand name suggestions for ${result.keywords.join(', ')}.`);
      await refreshCollections().catch(() => {});
    } catch (generateError) {
      setError(generateError.message);
      setMessage('');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFavorite = async (suggestion, sourceHistoryId) => {
    try {
      const savedFavorite = await addFavorite({
        name: suggestion.name,
        keywords: form.keywords,
        sourceHistoryId,
      });

      setFavorites((current) => [savedFavorite, ...current]);
      setSavedNameSet((current) => {
        const next = new Set(current);
        next.add(suggestion.name.toLowerCase());
        return next;
      });
      setMessage(`${suggestion.name} was saved to favorites.`);
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await deleteHistory(id);
      await refreshCollections();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const handleDeleteFavorite = async (id, name) => {
    try {
      await deleteFavorite(id);
      setFavorites((current) => current.filter((item) => item._id !== id));
      setSavedNameSet((current) => {
        const next = new Set(current);
        next.delete(String(name).toLowerCase());
        return next;
      });
      setMessage(`${name} was removed from favorites.`);
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">Creativio</span>
          <h1>Generate brandable names from a few sharp keywords.</h1>
          <p>
            Turn inputs like tech, smart, and AI into a shortlist of names, then save the ones you want to revisit.
          </p>
        </div>

        <form className="generator-card" onSubmit={handleGenerate}>
          <label htmlFor="keywords" className="field-label">
            Keywords
          </label>
          <div className="input-row">
            <input
              id="keywords"
              name="keywords"
              value={form.keywords}
              onChange={handleChange}
              placeholder="tech, smart, ai"
              autoComplete="off"
            />
            <button type="submit" disabled={loading || hydrating}>
              {loading ? 'Generating...' : 'Generate'}
            </button>
          </div>
          <p className="field-help">Use commas to separate ideas. The server stores every generation batch in MongoDB.</p>
          {message ? <div className="status-banner success">{message}</div> : null}
          {error ? <div className="status-banner error">{error}</div> : null}
        </form>
      </section>

      <section className="content-grid">
        <article className="section-card feature-panel">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Suggestions</span>
              <h2>Generated names</h2>
            </div>
            <span className="count-pill">{suggestions.length} live</span>
          </div>

          <div className="suggestion-grid">
            {suggestions.length ? (
              suggestions.map((suggestion) => {
                const isSaved = savedNameSet.has(suggestion.name.toLowerCase());

                return (
                  <div key={suggestion.name} className="suggestion-card">
                    <div>
                      <h3>{suggestion.name}</h3>
                      <p>Score {suggestion.score}</p>
                    </div>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => handleSaveFavorite(suggestion, lastHistoryId || history[0]?._id)}
                      disabled={isSaved}
                    >
                      {isSaved ? 'Saved' : 'Save favorite'}
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="empty-state">
                <h3>No suggestions yet</h3>
                <p>Run a generation to populate this panel.</p>
              </div>
            )}
          </div>
        </article>

        <aside className="sidebar-stack">
          <article className="section-card compact-card">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Favorites</span>
                <h2>Saved names</h2>
              </div>
              <span className="count-pill">{favorites.length}</span>
            </div>

            <div className="stack-list">
              {favorites.length ? (
                favorites.map((favorite) => (
                  <div key={favorite._id} className="stack-item">
                    <div>
                      <strong>{favorite.name}</strong>
                      <span>{favorite.keywords.join(', ') || 'No keywords stored'}</span>
                    </div>
                    <button type="button" className="text-button" onClick={() => handleDeleteFavorite(favorite._id, favorite.name)}>
                      Remove
                    </button>
                  </div>
                ))
              ) : (
                <p className="muted-copy">No favorites yet. Save a generated name to pin it here.</p>
              )}
            </div>
          </article>

          <article className="section-card compact-card">
            <div className="section-heading">
              <div>
                <span className="section-kicker">History</span>
                <h2>Recent generations</h2>
              </div>
              <span className="count-pill">{history.length}</span>
            </div>

            <div className="stack-list">
              {history.length ? (
                history.map((entry) => (
                  <div key={entry._id} className="stack-item history-item">
                    <div>
                      <strong>{entry.keywordString || entry.keywords.join(', ')}</strong>
                      <span>{entry.suggestions.length} suggestions</span>
                    </div>
                    <button type="button" className="text-button" onClick={() => handleDeleteHistory(entry._id)}>
                      Delete
                    </button>
                  </div>
                ))
              ) : (
                <p className="muted-copy">History will appear here once MongoDB is connected and a batch is generated.</p>
              )}
            </div>
          </article>
        </aside>
      </section>
    </main>
  );
};

export default App;
