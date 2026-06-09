import { useState } from 'react';

export default function HistoryList({
  history,
  allHistory,
  onDeleteHistory,
  onRegenerate,
  historyFilter,
  onFilterChange,
}) {
  const [showFilter, setShowFilter] = useState(false);

  return (
    <article className="section-card compact-card">
      <div className="section-heading">
        <div>
          <span className="section-kicker">History</span>
          <h2>Recent generations</h2>
        </div>
        <div className="history-controls">
          <span className="count-pill">{allHistory.length}</span>
          {allHistory.length > 0 && (
            <button
              type="button"
              className="icon-button small"
              onClick={() => setShowFilter((p) => !p)}
              title="Filter history"
            >
              {showFilter ? 'Close' : 'Filter'}
            </button>
          )}
        </div>
      </div>

      {showFilter && (
        <div className="filter-row">
          <input
            type="text"
            placeholder="Search history..."
            value={historyFilter}
            onChange={(e) => onFilterChange(e.target.value)}
            className="filter-input"
          />
        </div>
      )}

      <div className="stack-list">
        {history.length ? (
          history.map((entry) => (
            <div key={entry._id} className="stack-item history-item">
              <div>
                <strong>{entry.keywordString || entry.keywords?.join(', ')}</strong>
                <span>{entry.suggestions?.length || 0} suggestions</span>
              </div>
              <div className="history-actions">
                <button
                  type="button"
                  className="text-button"
                  onClick={() => onRegenerate(entry.keywordString)}
                  title="Regenerate with these keywords"
                >
                  Regen
                </button>
                <button
                  type="button"
                  className="text-button danger"
                  onClick={() => onDeleteHistory(entry._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="muted-copy">
            History will appear here once a batch is generated.
          </p>
        )}
      </div>
    </article>
  );
}
