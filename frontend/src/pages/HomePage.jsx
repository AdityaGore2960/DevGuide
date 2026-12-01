import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../api';
import RecentlyViewed from '../components/RecentlyViewed';
import './HomePage.css';

// Home page with a short introduction and clickable category cards
function HomePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load categories when the page mounts
  useEffect(function () {
    async function loadCategories() {
      setLoading(true);
      setError('');
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setError('Failed to load categories.');
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  return (
    <div>
      <section className="card home-hero">
        <h1>Welcome to DevGuide</h1>
        <p>
          Browse clear, beginner-friendly coding documentation and ask our AI
          assistant questions about any topic.
        </p>
      </section>

      {loading && <p className="loading-text">Loading categories...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <div className="category-grid">
          {categories.map(function (item) {
            return (
              <Link
                key={item.category}
                to={'/category/' + item.category}
                className="doc-card category-card"
              >
                <h3>{item.category}</h3>
                <p>{item.count} topics</p>
              </Link>
            );
          })}
        </div>
      )}

      <RecentlyViewed />
    </div>
  );
}

export default HomePage;

