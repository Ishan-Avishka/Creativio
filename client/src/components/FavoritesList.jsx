export default function FavoritesList({ favorites, onDeleteFavorite }) {
  return (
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
                <span>
                  {Array.isArray(favorite.keywords)
                    ? favorite.keywords.join(', ')
                    : 'No keywords stored'}
                </span>
              </div>
              <button
                type="button"
                className="text-button"
                onClick={() => onDeleteFavorite(favorite._id, favorite.name)}
              >
                Remove
              </button>
            </div>
          ))
        ) : (
          <p className="muted-copy">
            No favorites yet. Save a generated name to pin it here.
          </p>
        )}
      </div>
    </article>
  );
}
