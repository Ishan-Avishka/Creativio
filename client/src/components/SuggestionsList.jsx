export default function SuggestionsList({
  suggestions,
  history,
  savedNameSet,
  lastHistoryId,
  onSaveFavorite,
  onCopyName,
}) {
  const sourceId =
    lastHistoryId || (history.length > 0 ? history[0]._id : null);

  return (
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
                <div className="suggestion-info">
                  <h3>{suggestion.name}</h3>
                  <p>Score {suggestion.score}</p>
                  {suggestion.domainAvailable != null && (
                    <span
                      className={`domain-tag ${suggestion.domainAvailable ? 'available' : 'taken'}`}
                    >
                      {suggestion.domainAvailable ? '.com free' : '.com taken'}
                    </span>
                  )}
                </div>
                <div className="suggestion-actions">
                  <button
                    type="button"
                    className="icon-button"
                    title="Copy to clipboard"
                    onClick={() => onCopyName(suggestion.name)}
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => onSaveFavorite(suggestion, sourceId)}
                    disabled={isSaved}
                  >
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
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
  );
}
