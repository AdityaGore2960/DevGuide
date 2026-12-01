import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDocBySlug, getBookmarks, toggleBookmark, getProgress, toggleCompleted } from '../api';
import { addRecentlyViewed } from '../recentlyViewed';
import CodeBlock from '../components/CodeBlock';
import MarkdownText from '../components/MarkdownText';
import FeedbackBox from '../components/FeedbackBox';
import './DocPage.css';

// Displays the full documentation page for a single topic
function DocPage({ user }) {
  const { slug } = useParams();
  const [doc, setDoc] = useState(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  // Load the doc whenever the URL slug changes
  useEffect(function () {
    async function loadDoc() {
      setLoading(true);
      setNotFound(false);
      setError('');
      try {
        const data = await getDocBySlug(slug);
        setDoc(data);
        addRecentlyViewed(data);
        document.title = data.title + ' - DevGuide';
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setNotFound(true);
        } else {
          setError('Failed to load this topic.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadDoc();
  }, [slug]);

  // Check if this doc is bookmarked and completed when user or doc changes
  useEffect(function () {
    if (!user || !doc) {
      setBookmarked(false);
      setCompleted(false);
      return;
    }

    async function checkUserStatus() {
      try {
        const list = await getBookmarks();
        setBookmarked(list.some(function (item) { return item._id === doc._id; }));
      } catch (err) {
        setBookmarked(false);
      }

      try {
        const progress = await getProgress();
        setCompleted((progress.completedSlugs || []).includes(doc.slug));
      } catch (err) {
        setCompleted(false);
      }
    }

    checkUserStatus();
  }, [user, doc]);

  // Toggle bookmark state for the current doc
  async function handleBookmarkClick() {
    if (!doc) {
      return;
    }
    try {
      const data = await toggleBookmark(doc._id);
      setBookmarked(data.bookmarked);
    } catch (err) {
      setError('Could not update bookmark.');
    }
  }

  // Toggle completed state for the current doc
  async function handleCompleteClick() {
    if (!doc) {
      return;
    }
    try {
      const data = await toggleCompleted(doc._id);
      setCompleted(data.completed);
    } catch (err) {
      setError('Could not update progress.');
    }
  }

  if (loading) {
    return <p className="loading-text">Loading topic...</p>;
  }

  if (notFound) {
    return (
      <div className="card">
        <h1>Topic not found</h1>
        <p style={{ margin: '12px 0' }}>
          We could not find a documentation page for "{slug}".
        </p>
        <Link to="/">Go back to Home</Link>
      </div>
    );
  }

  if (error || !doc) {
    return <p className="error-text">{error || 'Something went wrong.'}</p>;
  }

  // Map doc category to the language name used by CodeBlock
  function getDocCodeLanguage(category) {
    if (category === 'html' || category === 'css') {
      return category;
    }
    return 'javascript';
  }

  return (
    <article className="card doc-page">
      <div>
        <div className="doc-title-row">
          <h1>{doc.title}</h1>
          {user && (
            <div className="doc-user-actions">
              <button
                type="button"
                className={completed ? 'complete-btn completed' : 'complete-btn'}
                onClick={handleCompleteClick}
              >
                {completed ? '✓ Completed' : 'Mark as completed'}
              </button>
              <button
                type="button"
                className={bookmarked ? 'bookmark-btn bookmarked' : 'bookmark-btn'}
                onClick={handleBookmarkClick}
              >
                {bookmarked ? '★ Bookmarked' : '☆ Bookmark'}
              </button>
            </div>
          )}
          {!user && (
            <span className="bookmark-hint">
              <Link to="/login">Log in</Link> to bookmark
            </span>
          )}
        </div>
        <span className="doc-category-tag">{doc.category}</span>
        <p className="doc-summary">{doc.summary}</p>
      </div>

      <section className="doc-section">
        <h2>Explanation</h2>
        <MarkdownText text={doc.content} />
      </section>

      {doc.syntax && (
        <section className="doc-section">
          <h2>Syntax</h2>
          <CodeBlock code={doc.syntax} language={getDocCodeLanguage(doc.category)} />
        </section>
      )}

      {doc.examples && doc.examples.length > 0 && (
        <section className="doc-section">
          <h2>Examples</h2>
          {doc.examples.map(function (example, index) {
            return (
              <div key={index} className="example-item">
                <h3>{example.title}</h3>
                <CodeBlock code={example.code} language={getDocCodeLanguage(doc.category)} />
                {example.output && (
                  <p className="example-output">
                    <strong>Output:</strong> {example.output}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}

      {doc.commonMistakes && doc.commonMistakes.length > 0 && (
        <section className="doc-section">
          <h2>Common Mistakes</h2>
          <ul className="mistakes-list">
            {doc.commonMistakes.map(function (mistake, index) {
              return <li key={index}>{mistake}</li>;
            })}
          </ul>
        </section>
      )}

      {doc.relatedTopics && doc.relatedTopics.length > 0 && (
        <section className="doc-section">
          <h2>Related Topics</h2>
          <div className="related-list">
            {doc.relatedTopics.map(function (topicSlug) {
              return (
                <Link
                  key={topicSlug}
                  to={'/docs/' + topicSlug}
                  className="related-link"
                >
                  {topicSlug}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <FeedbackBox docId={doc._id} user={user} />
    </article>
  );
}

export default DocPage;

