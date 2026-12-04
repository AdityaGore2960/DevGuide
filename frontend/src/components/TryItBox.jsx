import { useState, useEffect, useRef } from 'react';
import './TryItBox.css';

// Build sandboxed iframe srcdoc HTML for html, css, or javascript snippets
function buildSrcDoc(category, code) {
  if (category === 'html') {
    return code;
  }
  if (category === 'css') {
    return '<style>' + code + '</style>' +
      '<div class="container box cards navbar">' +
      '<h1>Sample Heading</h1><p>Sample paragraph text.</p>' +
      '<button type="button">Sample Button</button></div>';
  }
  return '<script>' +
    'console.log = function () {' +
    '  var parts = [];' +
    '  for (var i = 0; i < arguments.length; i++) {' +
    '    var v = arguments[i];' +
    '    parts.push(typeof v === "object" ? JSON.stringify(v) : String(v));' +
    '  }' +
    '  window.parent.postMessage({ type: "devguide-tryit-log", text: parts.join(" ") }, "*");' +
    '};' +
    'try { ' + code + ' } catch (err) {' +
    '  window.parent.postMessage({ type: "devguide-tryit-log", text: "Error: " + err.message }, "*");' +
    '}' +
    '<\/script>';
}

// Interactive "Try it" sandbox for html, css, and javascript doc examples
function TryItBox({ category, initialCode }) {
  const [code, setCode] = useState(initialCode || '');
  const [srcDoc, setSrcDoc] = useState('');
  const [logs, setLogs] = useState([]);
  const iframeRef = useRef(null);

  const allowed = category === 'html' || category === 'css' || category === 'javascript';

  // Reset editor and output when switching to a different doc
  useEffect(function () {
    setCode(initialCode || '');
    setSrcDoc('');
    setLogs([]);
  }, [initialCode, category]);

  // Listen for console.log messages posted from our sandboxed iframe
  useEffect(function () {
    function handleMessage(event) {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) {
        return;
      }
      if (event.data && event.data.type === 'devguide-tryit-log') {
        setLogs(function (prev) {
          return [...prev, event.data.text];
        });
      }
    }

    window.addEventListener('message', handleMessage);
    return function () {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  if (!allowed) {
    return null;
  }

  // Run the current editor code inside the sandboxed iframe
  function handleRunClick() {
    setLogs([]);
    setSrcDoc(buildSrcDoc(category, code));
  }

  // Restore the original example code and clear output
  function handleResetClick() {
    setCode(initialCode || '');
    setSrcDoc('');
    setLogs([]);
  }

  return (
    <section className="tryit-box">
      <div className="tryit-header">
        <h2>Try it</h2>
        <div className="tryit-actions">
          <button type="button" className="btn" onClick={handleRunClick}>
            Run
          </button>
          <button type="button" className="tryit-reset-btn" onClick={handleResetClick}>
            Reset
          </button>
        </div>
      </div>

      <textarea
        className="tryit-textarea"
        aria-label="Try it code editor"
        value={code}
        onChange={function (e) { setCode(e.target.value); }}
      />

      {/* Safe: sandbox="allow-scripts" without allow-same-origin isolates the iframe on a null origin */}
      {srcDoc && category !== 'javascript' && (
        <iframe
          ref={iframeRef}
          title="Code preview"
          className="tryit-frame"
          srcDoc={srcDoc}
          sandbox="allow-scripts"
        />
      )}

      {srcDoc && category === 'javascript' && (
        <iframe
          ref={iframeRef}
          title="JavaScript runner"
          style={{ display: 'none' }}
          srcDoc={srcDoc}
          sandbox="allow-scripts"
        />
      )}

      {category === 'javascript' && logs.length > 0 && (
        <div className="tryit-logs">
          {logs.map(function (line, idx) {
            return <div key={idx}>{line}</div>;
          })}
        </div>
      )}
    </section>
  );
}

export default TryItBox;

