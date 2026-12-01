import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchDocs } from '../api';
import './SearchPage.css';

// Page displaying all search results for the query in ?q=...
function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Run search whenever the ?q= URL parameter changes
  useEffect(function () {
    if (!query) {
      setResults([]);
      return;
    }

    async function loadResults() {
      setLoading(true);
      setError('');
      try {
        const data = await searchDocs(query);
        setResults(data);
      } catch (err) {
        setError('Failed to search docs.');
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, [query]);

  return (
    <div>
      <h1 className="search-header">Search Results for "{query}"</h1>

      {loading && <p className="loading-text">Searching...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && results.length === 0 && (
        <p>No results found.</p>
      )}

      {!loading && !error && results.length > 0 && (
        <div className="search-results-list">
          {results.map(function (doc) {
            return (
              <Link key={doc.slug} to={'/docs/' + doc.slug} className="doc-card">
                <h2 className="search-result-title">{doc.title}</h2>
                <span className="search-result-category">{doc.category}</span>
                <p className="search-result-summary">{doc.summary}</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SearchPage;

