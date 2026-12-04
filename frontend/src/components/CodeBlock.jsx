import { useState } from 'react';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import './CodeBlock.css';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);

// Map common language aliases to registered highlight.js language names
function getLanguage(value) {
  const name = (value || '').toLowerCase().trim();
  if (name === 'html') {
    return 'xml';
  }
  if (name === 'js' || name === 'javascript') {
    return 'javascript';
  }
  if (name === 'css') {
    return 'css';
  }
  if (name === 'json') {
    return 'json';
  }
  if (name === 'bash' || name === 'sh') {
    return 'bash';
  }
  return 'plaintext';
}

// Displays a syntax-highlighted code snippet with a Copy button
function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false);

  // Copy the original plain code text to the clipboard
  async function handleCopyClick() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(function () {
        setCopied(false);
      }, 2000);
    } catch (err) {
      setCopied(false);
    }
  }

  const mappedLang = getLanguage(language);
  const canHighlight = mappedLang !== 'plaintext' && Boolean(hljs.getLanguage(mappedLang));
  const highlightedHtml = canHighlight
    ? hljs.highlight(code || '', { language: mappedLang }).value
    : '';

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-lang-label">{language || 'code'}</span>
        <button type="button" className="copy-btn" onClick={handleCopyClick}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre>
        {canHighlight ? (
          // Safe: highlight.js HTML-escapes all input before wrapping tokens in <span> tags
          <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}

export default CodeBlock;
