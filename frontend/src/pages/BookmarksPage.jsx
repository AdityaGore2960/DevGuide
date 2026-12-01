import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getBookmarks } from '../api';
import './BookmarksPage.css';

// Page listing all docs bookmarked by the logged-in user
function BookmarksPage({ user }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load bookmarked docs when the page mounts or user changes
  useEffect(function () {
    document.title = 'My Bookmarks - DevGuide';
    if (!user) {
      setLoading(false);
      return;
    }

    async function loadBookmarks() {
      setLoading(true);
      setError('');
      try {
        const data = await getBookmarks();
        setDocs(data);
      } catch (err) {
        setError('Failed to load bookmarks.');
      } finally {
        setLoading(false);
      }
    }

    loadBookmarks();
  }, [user]);

  if (!user) {
    return (
      <div className="card">
        <h1>My Bookmarks</h1>
        <p style={{ marginTop: '12px' }}>
          Please <Link to="/login">log in</Link> to view your saved bookmarks.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1>My Bookmarks</h1>
      {loading && <p className="loading-text">Loading bookmarks...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && docs.length === 0 && (
        <p style={{ marginTop: '12px' }}>You have no bookmarks yet.</p>
      )}
      {!loading && !error && docs.length > 0 && (
        <div className="bookmarks-list">
          {docs.map(function (doc) {
            return (
              <Link key={doc.slug} to={'/docs/' + doc.slug} className="doc-card">
                <h2 className="bookmark-card-title">{doc.title}</h2>
                <span className="bookmark-card-category">{doc.category}</span>
                <p>{doc.summary}</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BookmarksPage;

