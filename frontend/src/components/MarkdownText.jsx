import ReactMarkdown from 'react-markdown';
import CodeBlock from './CodeBlock';
import './MarkdownText.css';

// Safely render Markdown text using CodeBlock for fenced code and safe external links
function MarkdownText({ text }) {
  const components = {
    pre: function ({ children }) {
      return <>{children}</>;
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

