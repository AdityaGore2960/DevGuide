import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRecentlyViewed, clearRecentlyViewed } from '../recentlyViewed';
import './RecentlyViewed.css';

// Displays up to 5 recently viewed documentation topics with a Clear button
function RecentlyViewed() {
  const [items, setItems] = useState([]);

  // Load recently viewed items on mount
  useEffect(function () {
    setItems(getRecentlyViewed());
  }, []);

  // Clear recently viewed items from localStorage and state
  function handleClearClick() {
    clearRecentlyViewed();
    setItems([]);
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="card recent-section">
      <div className="recent-header">
        <h2>Continue where you left off</h2>
        <button type="button" className="recent-clear-btn" onClick={handleClearClick}>
          Clear
        </button>
      </div>
      <div className="recent-list">
        {items.map(function (item) {
          return (
            <Link key={item.slug} to={'/docs/' + item.slug} className="recent-item">
              <span>{item.title}</span>
              <span className="recent-category">{item.category}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default RecentlyViewed;

