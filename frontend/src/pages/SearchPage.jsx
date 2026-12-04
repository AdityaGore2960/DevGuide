import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchDocs } from '../api';
import './SearchPage.css';

const CATEGORIES = ['html', 'css', 'javascript', 'react', 'nodejs', 'mongodb'];

// Escape regex characters and wrap matching search terms in <mark> React elements
function highlightText(text, query) {
  const source = text || '';
  const trimmed = (query || '').trim();
  if (!trimmed) {
    return source;
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp('(' + escaped + ')', 'gi');
  const parts = source.split(regex);

  return parts.map(function (part, index) {
    if (part.toLowerCase() === trimmed.toLowerCase()) {
      return <mark key={index}>{part}</mark>;
    }
    return part;
  });
}

// Page displaying filtered and paginated search results for ?q=...
function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [page, setPage] = useState(1);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset to page 1 whenever the query or filters change
  useEffect(function () {
    setPage(1);
  }, [query, category, difficulty]);

  // Run search whenever query, filters, or page changes
  useEffect(function () {
    document.title = query ? 'Search: ' + query + ' - DevGuide' : 'Search - DevGuide';
    if (!query) {
      setResults([]);
      setTotal(0);
      setTotalPages(1);
      return;
    }

    async function loadResults() {
      setLoading(true);
      setError('');
      try {
        const data = await searchDocs(query, { category, difficulty, page, limit: 10 });
        setResults(data.results || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError('Failed to search docs.');
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, [query, category, difficulty, page]);

  return (
    <div>
      <h1 className="search-header">
        {total} {total === 1 ? 'result' : 'results'} for "{query}"
      </h1>

      <div className="search-filters">
        <select
          className="search-filter-select"
          aria-label="Filter by category"
          value={category}
          onChange={function (e) { setCategory(e.target.value); }}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(function (cat) {
            return <option key={cat} value={cat}>{cat}</option>;
          })}
        </select>

        <select
          className="search-filter-select"
          aria-label="Filter by difficulty"
          value={difficulty}
          onChange={function (e) { setDifficulty(e.target.value); }}
        >
          <option value="">All Levels</option>
          <option value="beginner">beginner</option>
          <option value="intermediate">intermediate</option>
          <option value="advanced">advanced</option>
        </select>
      </div>

      {loading && <p className="loading-text">Searching...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && results.length === 0 && (
        <div className="card">
          <p>No topics found.</p>
          <div className="search-empty-links">
            {CATEGORIES.map(function (cat) {
              return (
                <Link key={cat} to={'/category/' + cat} className="related-link">
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <>
          <div className="search-results-list">
            {results.map(function (doc) {
              return (
                <Link key={doc.slug} to={'/docs/' + doc.slug} className="doc-card">
                  <h2 className="search-result-title">
                    {highlightText(doc.title, query)}
                  </h2>
                  <div className="search-result-meta">
                    <span className="search-result-category">{doc.category}</span>
                    {doc.difficulty && (
                      <span className="search-result-difficulty">{doc.difficulty}</span>
                    )}
                  </div>
                  <p className="search-result-summary">
                    {highlightText(doc.summary, query)}
                  </p>
                </Link>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="search-pagination">
              <button
                type="button"
                className="btn"
                disabled={page <= 1}
                onClick={function () { setPage(page - 1); }}
              >
                Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                type="button"
                className="btn"
                disabled={page >= totalPages}
                onClick={function () { setPage(page + 1); }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default SearchPage;
