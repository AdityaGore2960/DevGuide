import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { sendChat, getChatHistory, clearChatHistory } from '../api';
import ChatMessage from './ChatMessage';
import './ChatWidget.css';

const SUGGESTIONS = ['Explain this topic', 'Show an example', 'Common mistakes'];

// Floating AI assistant widget with topic-aware chat and saved history
function ChatWidget({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! Ask me any coding question.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const location = useLocation();

  // Clear saved history view if the user logs out
  useEffect(function () {
    if (!user) {
      setShowHistory(false);
      setHistory([]);
    }
  }, [user]);

  // Scroll to the newest message whenever messages or loading state changes
  useEffect(function () {
    if (messagesEndRef.current && !showHistory) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen, showHistory]);

  // Listen for "devguide-ask" custom events from doc shortcuts
  useEffect(function () {
    function handleAskEvent(event) {
      const msg = event.detail && event.detail.message ? event.detail.message : '';
      if (!msg.trim()) {
        return;
      }
      setIsOpen(true);
      submitMessage(msg);
    }

    window.addEventListener('devguide-ask', handleAskEvent);
    return function () {
      window.removeEventListener('devguide-ask', handleAskEvent);
    };
  }, [location.pathname, loading]);

  // Extract a readable topic name when viewing a /docs/:slug page
  function getCurrentTopic() {
    if (!location.pathname.startsWith('/docs/')) {
      return '';
    }
    return location.pathname.slice('/docs/'.length).replace(/-/g, ' ');
  }

  // Send a user message to the backend chat endpoint
  async function submitMessage(textToSend) {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) {
      return;
    }

    setError('');
    setShowHistory(false);
    setMessages(function (prev) {
      return [...prev, { role: 'user', text: trimmed }];
    });
    setInput('');
    setLoading(true);

    try {
      const data = await sendChat(trimmed, getCurrentTopic());
      setMessages(function (prev) {
        return [...prev, { role: 'assistant', text: data.reply }];
      });
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Could not reach the assistant.');
      }
    } finally {
      setLoading(false);
    }
  }

  // Toggle saved chat history view for logged-in users
  async function handleToggleHistory() {
    if (showHistory) {
      setShowHistory(false);
      return;
    }
    setError('');
    try {
      const data = await getChatHistory();
      setHistory(data);
      setShowHistory(true);
    } catch (err) {
      setError('Could not load chat history.');
    }
  }

  // Clear all saved chat history for the logged-in user
  async function handleClearHistory() {
    try {
      await clearChatHistory();
      setHistory([]);
    } catch (err) {
      setError('Could not clear chat history.');
    }
  }

  // Handle chat form submission
  function handleChatSubmit(event) {
    event.preventDefault();
    submitMessage(input);
  }

  if (!isOpen) {
    return (
      <button type="button" className="chat-fab" onClick={function () { setIsOpen(true); }}>
        Ask AI
      </button>
    );
  }

  return (
    <div className="chat-box">
      <div className="chat-header">
        <span>DevGuide Assistant</span>
        <div className="chat-header-actions">
          {user && (
            <button type="button" className="chat-history-btn" onClick={handleToggleHistory}>
              {showHistory ? 'Chat' : 'History'}
            </button>
          )}
          <button type="button" className="chat-close-btn" aria-label="Close chat" onClick={function () { setIsOpen(false); }}>
            ×
          </button>
        </div>
      </div>

      {showHistory ? (
        <div className="chat-messages">
          {history.length === 0 && <p className="chat-thinking">No saved chats yet.</p>}
          {history.length > 0 && (
            <button type="button" className="chat-suggestion-btn" onClick={handleClearHistory}>
              Clear History
            </button>
          )}
          {history.map(function (chat) {
            return (
              <div key={chat._id} className="chat-history-item">
                <p className="chat-history-topic">{chat.topic || 'General'}</p>
                {chat.messages.map(function (m, idx) {
                  return <p key={idx}><strong>{m.role}:</strong> {m.text.slice(0, 120)}</p>;
                })}
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="chat-messages">
            {messages.map(function (msg, index) {
              return <ChatMessage key={index} role={msg.role} text={msg.text} />;
            })}
            {loading && <p className="chat-thinking">Thinking...</p>}
            {error && <p className="error-text">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-suggestions">
            {SUGGESTIONS.map(function (item) {
              return (
                <button
                  key={item}
                  type="button"
                  className="chat-suggestion-btn"
                  disabled={loading}
                  onClick={function () { submitMessage(item); }}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <form className="chat-form" onSubmit={handleChatSubmit}>
            <input
              type="text"
              className="chat-input"
              placeholder="Ask a coding question..."
              aria-label="Ask a coding question"
              value={input}
              onChange={function (e) { setInput(e.target.value); }}
            />
            <button type="submit" className="btn" disabled={loading || !input.trim()}>
              Send
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default ChatWidget;
