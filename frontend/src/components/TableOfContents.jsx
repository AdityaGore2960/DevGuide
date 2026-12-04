import { useState, useEffect } from 'react';
import './TableOfContents.css';

// Sticky right-side "On this page" table of contents with scroll spy
function TableOfContents({ headings }) {
  const [activeId, setActiveId] = useState('');

  // Track which heading is currently visible while scrolling
  useEffect(function () {
    if (!headings || headings.length < 2) {
      return;
    }

    setActiveId(headings[0].id);

    function handleScroll() {
      let current = headings[0].id;
      for (let i = 0; i < headings.length; i++) {
        const el = document.getElementById(headings[i].id);
        if (el && el.getBoundingClientRect().top <= 120) {
          current = headings[i].id;
        }
      }
      setActiveId(current);
    }

    window.addEventListener('scroll', handleScroll);
    return function () {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [headings]);

  // Smoothly scroll to the clicked heading
  function handleHeadingClick(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setActiveId(id);
    }
  }

  if (!headings || headings.length < 2) {
    return null;
  }

  return (
    <aside className="toc-panel" aria-label="On this page">
      <h2 className="toc-title">On this page</h2>
      <ul className="toc-list">
        {headings.map(function (item) {
          const isActive = item.id === activeId;
          const itemClass = item.level === 3 ? 'toc-item-sub' : '';
          return (
            <li key={item.id} className={itemClass}>
              <button
                type="button"
                className={isActive ? 'toc-link-btn active' : 'toc-link-btn'}
                onClick={function () { handleHeadingClick(item.id); }}
              >
                {item.text}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default TableOfContents;

