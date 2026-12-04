import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDocBySlug, getDocsTree, getBookmarks, toggleBookmark, getProgress, toggleCompleted } from '../api';
import { addRecentlyViewed } from '../recentlyViewed';
import { getHeadings } from '../tocHelper';
import CodeBlock from '../components/CodeBlock';
import MarkdownText from '../components/MarkdownText';
import FeedbackBox from '../components/FeedbackBox';
import TableOfContents from '../components/TableOfContents';
import ReadingProgressBar from '../components/ReadingProgressBar';
import TryItBox from '../components/TryItBox';
import './DocPage.css';

// Displays the full documentation page for a single topic
function DocPage({ user }) {
  const { slug } = useParams();
  const [doc, setDoc] = useState(null);
  const [prevTopic, setPrevTopic] = useState(null);
  const [nextTopic, setNextTopic] = useState(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [openExamples, setOpenExamples] = useState({ 0: true });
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
        setOpenExamples({ 0: true });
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

  // Find Previous and Next topics within the same category from the tree
  useEffect(function () {
    if (!doc) {
      setPrevTopic(null);
      setNextTopic(null);
      return;
    }

    async function loadNeighbors() {
      try {
        const tree = await getDocsTree();
        const catEntry = tree.find(function (c) { return c.category === doc.category; });
        if (!catEntry) {
          setPrevTopic(null);
          setNextTopic(null);
          return;
        }
        const flat = [];
        for (let g = 0; g < catEntry.groups.length; g++) {
          const topics = catEntry.groups[g].topics;
          for (let t = 0; t < topics.length; t++) {
            flat.push(topics[t]);
          }
        }
        const idx = flat.findIndex(function (t) { return t.slug === doc.slug; });
        setPrevTopic(idx > 0 ? flat[idx - 1] : null);
        setNextTopic(idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null);
      } catch (err) {
        setPrevTopic(null);
        setNextTopic(null);
      }
    }

    loadNeighbors();
  }, [doc]);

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

  // Toggle one example open or closed
  function handleToggleExample(index) {
    setOpenExamples(function (prev) {
      return { ...prev, [index]: !prev[index] };
    });
  }

  // Expand or collapse all examples at once
  function handleToggleAllExamples() {
    const examples = doc.examples || [];
    const anyClosed = examples.some(function (_, idx) {
      return !openExamples[idx];
    });
    const next = {};
    for (let i = 0; i < examples.length; i++) {
      next[i] = anyClosed;
    }
    setOpenExamples(next);
  }

  const headings = getHeadings(doc.content);
  const difficulty = doc.difficulty || 'beginner';
  const readTime = doc.readTimeMinutes || 1;
  const updatedLabel = doc.updatedAt ? new Date(doc.updatedAt).toLocaleDateString() : '';
  const allExamplesOpen = (doc.examples || []).every(function (_, idx) { return Boolean(openExamples[idx]); });

  return (
    <>
      <ReadingProgressBar />
      <div className="doc-with-toc">
        <article className="card doc-page">
      <nav className="doc-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>&gt;</span>
        <Link to={'/category/' + doc.category} className="doc-breadcrumb-cat">
          {doc.category}
        </Link>
        {doc.group && (
          <>
            <span>&gt;</span>
            <Link to={'/category/' + doc.category}>{doc.group}</Link>
          </>
        )}
        <span>&gt;</span>
        <span>{doc.title}</span>
      </nav>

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
        <div className="doc-meta-row">
          <span className="doc-category-tag">{doc.category}</span>
          <span className={'doc-difficulty doc-difficulty-' + difficulty}>
            {difficulty}
          </span>
          <span className="doc-meta-text">{readTime} min read</span>
          {updatedLabel && (
            <span className="doc-meta-text">Updated {updatedLabel}</span>
          )}
          <button
            type="button"
            className="print-btn"
            onClick={function () { window.print(); }}
          >
            Print / Save as PDF
          </button>
          <button
            type="button"
            className="ask-ai-mini-btn"
            onClick={function () {
              window.dispatchEvent(
                new CustomEvent('devguide-ask', {
                  detail: { message: 'Ask me one multiple-choice question about this topic.' },
                })
              );
            }}
          >
            Quiz me
          </button>
        </div>
        <p className="doc-summary">{doc.summary}</p>
      </div>

      {doc.keyPoints && doc.keyPoints.length > 0 && (
        <section className="key-points-box">
          <h2>Key Points</h2>
          <ul className="key-points-list">
            {doc.keyPoints.map(function (point, index) {
              return <li key={index}>{point}</li>;
            })}
          </ul>
        </section>
      )}

      <section className="doc-section">
        <h2>Explanation</h2>
        <MarkdownText text={doc.content} showAskButton={true} />
      </section>

      {doc.syntax && (
        <section className="doc-section">
          <h2>Syntax</h2>
          <p className="syntax-label">Standard syntax pattern</p>
          <CodeBlock code={doc.syntax} language={getDocCodeLanguage(doc.category)} />
        </section>
      )}

      {doc.examples && doc.examples.length > 0 && (
        <section className="doc-section">
          <div className="examples-header">
            <h2>Examples</h2>
            <button
              type="button"
              className="examples-toggle-all"
              onClick={handleToggleAllExamples}
            >
              {allExamplesOpen ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
          {doc.examples.map(function (example, index) {
            const isOpen = Boolean(openExamples[index]);
            return (
              <div key={index} className="example-item">
                <div className="example-toggle-row">
                  <button
                    type="button"
                    className="example-toggle-btn"
                    onClick={function () { handleToggleExample(index); }}
                  >
                    <span>{example.title}</span>
                    <span>{isOpen ? '▾' : '▸'}</span>
                  </button>
                  <button
                    type="button"
                    className="ask-ai-mini-btn"
                    onClick={function () {
                      const msg = ('Explain this code step by step: ' + example.title + '\n' + example.code).slice(0, 450);
                      window.dispatchEvent(new CustomEvent('devguide-ask', { detail: { message: msg } }));
                    }}
                  >
                    Ask AI
                  </button>
                </div>
                {isOpen && (
                  <>
                    <CodeBlock code={example.code} language={getDocCodeLanguage(doc.category)} />
                    {example.output && (
                      <p className="example-output">
                        <strong>Output:</strong> {example.output}
                      </p>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </section>
      )}

      {doc.examples && doc.examples.length > 0 && (
        <TryItBox category={doc.category} initialCode={doc.examples[0].code} />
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

      {(prevTopic || nextTopic) && (
        <div className="doc-prev-next">
          {prevTopic ? (
            <Link to={'/docs/' + prevTopic.slug} className="doc-nav-btn">
              ← Previous: {prevTopic.title}
            </Link>
          ) : (
            <span />
          )}
          {nextTopic && (
            <Link to={'/docs/' + nextTopic.slug} className="doc-nav-btn">
              Next: {nextTopic.title} →
            </Link>
          )}
        </div>
      )}
      </article>
      <TableOfContents headings={headings} />
      </div>
    </>
  );
}

export default DocPage;

