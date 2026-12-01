import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProgress } from '../api';
import ProgressBar from '../components/ProgressBar';
import './ProgressPage.css';

// Page showing overall and per-category doc completion progress
function ProgressPage({ user }) {
  const [perCategory, setPerCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load progress when the page mounts or user changes
  useEffect(function () {
    document.title = 'My Progress - DevGuide';
    if (!user) {
      setLoading(false);
      return;
    }

    async function loadProgress() {
      setLoading(true);
      setError('');
      try {
        const data = await getProgress();
        setPerCategory(data.perCategory || []);
      } catch (err) {
        setError('Failed to load progress.');
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, [user]);

  if (!user) {
    return (
      <div className="card">
        <h1>My Progress</h1>
        <p style={{ marginTop: '12px' }}>
          Please <Link to="/login">log in</Link> to track your learning progress.
        </p>
      </div>
    );
  }

  let totalDone = 0;
  let totalDocs = 0;
  for (let i = 0; i < perCategory.length; i++) {
    totalDone = totalDone + perCategory[i].completed;
    totalDocs = totalDocs + perCategory[i].total;
  }

  return (
    <div>
      <h1>My Progress</h1>

      {loading && <p className="loading-text">Loading progress...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <div className="progress-grid">
          <div className="card">
            <h2>Overall Progress</h2>
            <ProgressBar completed={totalDone} total={totalDocs} />
          </div>

          {perCategory.map(function (item) {
            return (
              <div key={item.category} className="card">
                <h3 className="progress-category-title">
                  <Link to={'/category/' + item.category}>{item.category}</Link>
                </h3>
                <ProgressBar completed={item.completed} total={item.total} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ProgressPage;

