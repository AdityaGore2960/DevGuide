import { Link } from 'react-router-dom';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';
import './Header.css';

// Top navigation bar with logo, search bar, and auth links
function Header({ user, onLogout }) {
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          <span className="logo-accent">D</span>evGuide
        </Link>
        <SearchBar />
        <nav className="header-nav">
          <Link to="/" className="header-link">
            Home
          </Link>
          <ThemeToggle />
          {!user && (
            <>
              <Link to="/login" className="btn-outline header-auth-btn">
                Login
              </Link>
              <Link to="/register" className="btn-primary header-auth-btn">
                Register
              </Link>
            </>
          )}
          {user && (
            <>
              <Link to="/bookmarks" className="header-link">
                My Bookmarks
              </Link>
              <Link to="/progress" className="header-link">
                My Progress
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="header-link">
                  Admin
                </Link>
              )}
              <span className="header-user">{user.name}</span>
              <button
                type="button"
                className="header-logout-btn"
                onClick={onLogout}
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
