import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getDocsTree } from '../api';
import './Sidebar.css';

// Collapsible navigation tree: category -> group -> topics
function Sidebar() {
  const [tree, setTree] = useState([]);
  const [openCategories, setOpenCategories] = useState({});
  const [openGroups, setOpenGroups] = useState({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();

  // Load the full docs tree on mount
  useEffect(function () {
    async function loadTree() {
      setLoading(true);
      setError('');
      try {
        const data = await getDocsTree();
        setTree(data);
      } catch (err) {
        setError('Could not load topics.');
      } finally {
        setLoading(false);
      }
    }

    loadTree();
  }, []);

  // Open the category and group matching the current URL
  useEffect(function () {
    setMobileOpen(false);
    if (location.pathname.startsWith('/category/')) {
      const cat = location.pathname.slice('/category/'.length);
      setOpenCategories(function (prev) { return { ...prev, [cat]: true }; });
      return;
    }

    if (location.pathname.startsWith('/docs/')) {
      const currentSlug = location.pathname.slice('/docs/'.length);
      for (let c = 0; c < tree.length; c++) {
        const catObj = tree[c];
        for (let g = 0; g < catObj.groups.length; g++) {
          const grpObj = catObj.groups[g];
          const found = grpObj.topics.some(function (t) { return t.slug === currentSlug; });
          if (found) {
            const groupKey = catObj.category + ':' + grpObj.group;
            setOpenCategories(function (prev) { return { ...prev, [catObj.category]: true }; });
            setOpenGroups(function (prev) { return { ...prev, [groupKey]: true }; });
            return;
          }
        }
      }
    }
  }, [location.pathname, tree]);

  // Toggle a category open or closed
  function handleToggleCategory(cat) {
    setOpenCategories(function (prev) {
      return { ...prev, [cat]: !prev[cat] };
    });
  }

  // Toggle a group open or closed
  function handleToggleGroup(groupKey) {
    setOpenGroups(function (prev) {
      return { ...prev, [groupKey]: !prev[groupKey] };
    });
  }

  const currentSlug = location.pathname.startsWith('/docs/')
    ? location.pathname.slice('/docs/'.length)
    : '';

  return (
    <aside className="sidebar">
      <button
        type="button"
        className="sidebar-mobile-toggle"
        onClick={function () { setMobileOpen(!mobileOpen); }}
      >
        {mobileOpen ? 'Close Topics' : 'Browse Topics'}
      </button>

      <div className={mobileOpen ? 'sidebar-tree-body open' : 'sidebar-tree-body'}>
        <h2 className="sidebar-title">Topics</h2>
        {loading && <p className="loading-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && tree.map(function (catObj) {
          const isCatOpen = Boolean(openCategories[catObj.category]);
          return (
            <div key={catObj.category}>
              <button
                type="button"
                className="tree-cat-btn"
                onClick={function () { handleToggleCategory(catObj.category); }}
              >
                <span>{catObj.category}</span>
                <span>{isCatOpen ? '−' : '+'}</span>
              </button>

              {isCatOpen && (
                <div className="tree-groups">
                  {catObj.groups.map(function (grpObj) {
                    const groupKey = catObj.category + ':' + grpObj.group;
                    const isGrpOpen = Boolean(openGroups[groupKey]);
                    return (
                      <div key={groupKey}>
                        <button
                          type="button"
                          className="tree-group-btn"
                          onClick={function () { handleToggleGroup(groupKey); }}
                        >
                          <span>{grpObj.group}</span>
                          <span>{isGrpOpen ? '▾' : '▸'}</span>
                        </button>

                        {isGrpOpen && (
                          <ul className="tree-topics">
                            {grpObj.topics.map(function (topic) {
                              const isActive = topic.slug === currentSlug;
                              return (
                                <li key={topic.slug}>
                                  <Link
                                    to={'/docs/' + topic.slug}
                                    className={isActive ? 'tree-topic-link active' : 'tree-topic-link'}
                                  >
                                    {topic.title}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export default Sidebar;
