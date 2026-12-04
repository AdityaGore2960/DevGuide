import ReactMarkdown from 'react-markdown';
import { makeId } from '../tocHelper';
import CodeBlock from './CodeBlock';
import './MarkdownText.css';

// Extract plain text from React children for heading IDs
function getPlainText(children) {
  if (typeof children === 'string') {
    return children;
  }
  if (Array.isArray(children)) {
    return children.map(getPlainText).join('');
  }
  if (children && children.props && children.props.children) {
    return getPlainText(children.props.children);
  }
  return '';
}

// Copy the section URL with #id to clipboard
function handleAnchorClick(event, id) {
  event.preventDefault();
  const url = window.location.origin + window.location.pathname + '#' + id;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).catch(function () {});
  }
  window.history.replaceState(null, '', '#' + id);
}

// Dispatch a custom event to ask the AI widget about a specific section
function handleAskSection(headingText) {
  window.dispatchEvent(
    new CustomEvent('devguide-ask', {
      detail: { message: "Explain the section '" + headingText + "' in simple words." },
    })
  );
}

// Safely render Markdown text using CodeBlock for fenced code and safe external links
function MarkdownText({ text, showAskButton }) {
  const components = {
    pre: function ({ children }) {
      return <>{children}</>;
    },
    h2: function ({ children }) {
      const headingText = getPlainText(children);
      const id = makeId(headingText);
      return (
        <h2 id={id} className="md-heading">
          <span>{children}</span>
          <a href={'#' + id} className="md-anchor" aria-label="Copy section link" onClick={function (e) { handleAnchorClick(e, id); }}>
            #
          </a>
          {showAskButton && (
            <button
              type="button"
              className="md-ask-btn"
              onClick={function () { handleAskSection(headingText); }}
            >
              Ask AI about this section
            </button>
          )}
        </h2>
      );
    },
    h3: function ({ children }) {
      const id = makeId(getPlainText(children));
      return (
        <h3 id={id} className="md-heading">
          {children}
          <a href={'#' + id} className="md-anchor" aria-label="Copy section link" onClick={function (e) { handleAnchorClick(e, id); }}>
            #
          </a>
        </h3>
      );
    },
    code: function ({ className, children }) {
      const raw = String(children).replace(/\n$/, '');
      const isBlock = Boolean(className) || String(children).includes('\n');
      if (isBlock) {
        const lang = className ? className.replace('language-', '') : '';
        return <CodeBlock code={raw} language={lang} />;
      }
      return <code className="md-inline-code">{children}</code>;
    },
    a: function ({ href, children }) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    },
  };

  return (
    <div className="markdown-text">
      <ReactMarkdown components={components}>{text || ''}</ReactMarkdown>
    </div>
  );
}

export default MarkdownText;
