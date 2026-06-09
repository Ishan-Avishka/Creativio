import { useState } from 'react';
import GeneratorForm from './components/GeneratorForm.jsx';
import SuggestionsList from './components/SuggestionsList.jsx';
import FavoritesList from './components/FavoritesList.jsx';
import HistoryList from './components/HistoryList.jsx';
import Header from './components/Header.jsx';
import AuthForms from './components/AuthForms.jsx';
import useBrandGenerator from './hooks/useBrandGenerator.js';

const App = () => {
  const {
    form,
    suggestions,
    history,
    allHistory,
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
  } = useBrandGenerator();

  const [showAuth, setShowAuth] = useState(false);

  const lastHistoryId =
    suggestions.length && allHistory.length > 0 ? allHistory[0]._id : null;

  return (
    <>
      <Header
        user={user}
        onLogout={handleLogout}
        onShowAuth={() => setShowAuth(true)}
      />

      <main className="page-shell">
        {hydrating ? (
          <div className="skeleton-shell">
            <div className="skeleton hero-skeleton" />
            <div className="skeleton content-skeleton" />
          </div>
        ) : (
          <>
            <GeneratorForm
              form={form}
              loading={loading}
              hydrating={hydrating}
              error={error}
              message={message}
              handleChange={handleChange}
              handleGenerate={handleGenerate}
            />

            <section className="content-grid">
              <SuggestionsList
                suggestions={suggestions}
                history={allHistory}
                savedNameSet={savedNameSet}
                lastHistoryId={lastHistoryId}
                onSaveFavorite={handleSaveFavorite}
                onCopyName={handleCopyName}
              />

              <aside className="sidebar-stack">
                <FavoritesList
                  favorites={favorites}
                  onDeleteFavorite={handleDeleteFavorite}
                />
                <HistoryList
                  history={history}
                  allHistory={allHistory}
                  onDeleteHistory={handleDeleteHistory}
                  onRegenerate={handleRegenerate}
                  historyFilter={historyFilter}
                  onFilterChange={setHistoryFilter}
                />
              </aside>
            </section>
          </>
        )}
      </main>

      {showAuth && (
        <AuthForms
          onLogin={handleLogin}
          onRegister={handleRegister}
          onClose={() => setShowAuth(false)}
        />
      )}
    </>
  );
};

export default App;
