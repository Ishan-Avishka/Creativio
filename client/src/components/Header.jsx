export default function Header({ user, onLogout, onShowAuth }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="logo-area">
          <span className="logo-mark">C</span>
          <span className="logo-text">Creativio</span>
        </div>
        <div className="header-auth">
          {user ? (
            <div className="user-info">
              <span className="username-badge">{user.username}</span>
              <button type="button" className="text-button" onClick={onLogout}>
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="secondary-button"
              onClick={onShowAuth}
            >
              Login / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
