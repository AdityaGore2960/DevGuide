import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDocsByCategory, getProgress } from '../api';
import ProgressBar from '../components/ProgressBar';
import './CategoryPage.css';

// Page that lists all docs for the selected category and user's category progress
function CategoryPage({ user }) {
  const { name } = useParams();
  const [docs, setDocs] = useState([]);
  const [completedSlugs, setCompletedSlugs] = useState([]);
  const [categoryStats, setCategoryStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load docs whenever the category name in the URL changes
  useEffect(function () {
    document.title = name + ' - DevGuide';
    async function loadDocs() {
      setLoading(true);
      setError('');
      try {
        const data = await getDocsByCategory(name);
        setDocs(data);
      } catch (err) {
        setError('Failed to load docs for this category.');
      } finally {
        setLoading(false);
      }
    }

    loadDocs();
  }, [name]);

  // Load progress for logged-in users
  useEffect(function () {
    if (!user) {
      setCompletedSlugs([]);
      setCategoryStats(null);
      return;
    }

    async function loadProgress() {
      try {
        const data = await getProgress();
        setCompletedSlugs(data.completedSlugs || []);
        const match = (data.perCategory || []).find(function (item) {
          return item.category === name;
        });
        setCategoryStats(match || null);
      } catch (err) {
        setCompletedSlugs([]);
        setCategoryStats(null);
      }
    }

    loadProgress();
  }, [name, user]);

  return (
    <div>
      <h1 className="category-header">{name} Documentation</h1>

      {user && categoryStats && (
        <div style={{ marginBottom: '16px' }}>
          <ProgressBar completed={categoryStats.completed} total={categoryStats.total} />
        </div>
      )}

      {loading && <p className="loading-text">Loading docs...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && docs.length === 0 && (
        <p>No docs found in this category.</p>
      )}

      {!loading && !error && docs.length > 0 && (
        <div className="doc-list">
          {docs.map(function (doc) {
            const isDone = user && completedSlugs.includes(doc.slug);
            return (
              <Link key={doc.slug} to={'/docs/' + doc.slug} className="doc-card">
                <h2 className="doc-list-title">
                  <span>{doc.title}</span>
                  {isDone && <span className="doc-completed-tick">✓ Done</span>}
                </h2>
                <p className="doc-list-summary">{doc.summary}</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CategoryPage;
