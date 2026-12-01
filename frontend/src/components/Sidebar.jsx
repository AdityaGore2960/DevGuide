import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../api';
import './Sidebar.css';

// Sidebar displaying all documentation categories and their doc counts
function Sidebar() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load categories when the sidebar mounts
  useEffect(function () {
    async function loadCategories() {
      setLoading(true);
      setError('');
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setError('Could not load categories.');
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">Categories</h2>
      {loading && <p className="loading-text">Loading...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && (
        <ul className="sidebar-list">
          {categories.map(function (item) {
            return (
              <li key={item.category}>
                <Link to={'/category/' + item.category} className="sidebar-link">
                  <span>{item.category}</span>
                  <span className="sidebar-count">{item.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}

export default Sidebar;

