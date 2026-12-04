import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchDocs } from '../api';
import './SearchBar.css';

// Header search input with debounced live dropdown, "/" shortcut, and Escape-to-close
function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Focus search on "/" (when not in an input) and close dropdown on Escape
  useEffect(function () {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (event.key === '/') {
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          event.preventDefault();
          if (inputRef.current) {
            inputRef.current.focus();
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return function () {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Debounce search by 400ms when query has at least 2 characters
  useEffect(function () {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setOpen(false);
      setError('');
      return;
    }

    const timer = setTimeout(async function () {
      setLoading(true);
      setError('');
      try {
        const data = await searchDocs(trimmed, { limit: 6 });
        setResults((data.results || []).slice(0, 6));
        setOpen(true);
      } catch (err) {
        setError('Search failed.');
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 400);

    return function () {
      clearTimeout(timer);
    };
  }, [query]);

  // Update the search input value
  function handleSearchChange(event) {
    setQuery(event.target.value);
  }

  // Navigate to the full search results page when pressing Enter
  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length > 0) {
      setOpen(false);
      navigate('/search?q=' + encodeURIComponent(trimmed));
    }
  }

  // Close the dropdown when clicking a result
  function handleResultClick() {
    setOpen(false);
  }

  return (
    <div className="search-bar">
      <form onSubmit={handleSearchSubmit}>
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Search docs... (press /)"
          aria-label="Search documentation"
          value={query}
          onChange={handleSearchChange}
        />
      </form>

      {open && (
        <div className="search-dropdown">
          {loading && <p className="search-dropdown-status">Searching...</p>}
          {error && <p className="search-dropdown-status">{error}</p>}
          {!loading && !error && results.length === 0 && (
            <p className="search-dropdown-status">No results</p>
          )}
          {!loading && !error && results.map(function (doc) {
            return (
              <Link
                key={doc.slug}
                to={'/docs/' + doc.slug}
                className="search-dropdown-item"
                onClick={handleResultClick}
              >
                <span>{doc.title}</span>
                <span className="search-dropdown-category">{doc.category}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
