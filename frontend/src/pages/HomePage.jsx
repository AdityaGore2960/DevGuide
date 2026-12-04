import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, getBeginnerDocs, getPopularDocs, getLatestDocs } from '../api';
import SearchBar from '../components/SearchBar';
import RecentlyViewed from '../components/RecentlyViewed';
import './HomePage.css';

const CATEGORY_DESCRIPTIONS = {
  html: 'Structure web pages, forms, and accessible markup.',
  css: 'Style layouts with Flexbox, Grid, variables, and transitions.',
  javascript: 'Master functions, arrays, async code, and the DOM.',
  react: 'Build interactive UIs with components, hooks, and routing.',
  nodejs: 'Create backend APIs with Node.js and Express.',
  mongodb: 'Store, query, and aggregate documents in MongoDB.',
};

// Home page with search hero, categories, beginner row, popular/latest lists, and recent docs
function HomePage() {
  const [categories, setCategories] = useState([]);
  const [beginners, setBeginners] = useState([]);
  const [popular, setPopular] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load home page sections on mount
  useEffect(function () {
    document.title = 'DevGuide - Coding Documentation';
    async function loadHomeData() {
      setLoading(true);
      setError('');
      try {
        const [cats, beg, pop, lat] = await Promise.all([
          getCategories(),
          getBeginnerDocs(),
          getPopularDocs(),
          getLatestDocs(),
        ]);
        setCategories(cats);
        setBeginners(beg.slice(0, 6));
        setPopular(pop);
        setLatest(lat);
      } catch (err) {
        setError('Failed to load documentation.');
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, []);

  return (
    <div>
      <section className="card home-hero">
        <h1>
          Learn it. Look it up. <span className="accent-text">Ask AI.</span>
        </h1>
        <p>Browse clear coding docs, try runnable examples, and ask our AI tutor.</p>
        <SearchBar />
      </section>

      {loading && <p className="loading-text">Loading documentation...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <>
          <section className="home-section">
            <h2 className="home-section-title">Categories</h2>
            <div className="category-grid">
              {categories.map(function (item) {
                return (
                  <Link
                    key={item.category}
                    to={'/category/' + item.category}
                    className="card category-card"
                  >
                    <h3>{item.category}</h3>
                    <p className="category-desc">
                      {CATEGORY_DESCRIPTIONS[item.category] || 'Explore topics in this category.'}
                    </p>
                    <p className="category-count">{item.count} topics</p>
                  </Link>
                );
              })}
            </div>
          </section>

          {beginners.length > 0 && (
            <section className="home-section">
              <h2 className="home-section-title">Start here</h2>
              <div className="category-grid">
                {beginners.map(function (doc) {
                  return (
                    <Link key={doc.slug} to={'/docs/' + doc.slug} className="card category-card">
                      <h3>{doc.title}</h3>
                      <p className="category-desc">{doc.summary}</p>
                      <p className="category-count">{doc.category}</p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          <div className="home-columns">
            <section className="home-col">
              <h2 className="home-section-title">Popular topics</h2>
              <div className="home-list">
                {popular.map(function (doc) {
                  return (
                    <Link key={doc.slug} to={'/docs/' + doc.slug} className="home-list-item">
                      <span>{doc.title}</span>
                      <span className="home-list-cat">{doc.category}</span>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section className="home-col">
              <h2 className="home-section-title">Recently added</h2>
              <div className="home-list">
                {latest.map(function (doc) {
                  return (
                    <Link key={doc.slug} to={'/docs/' + doc.slug} className="home-list-item">
                      <span>{doc.title}</span>
                      <span className="home-list-cat">{doc.category}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      )}

      <RecentlyViewed />
    </div>
  );
}

export default HomePage;
