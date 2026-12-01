import MarkdownText from './MarkdownText';
import './ChatMessage.css';

// Renders a chat message: Markdown for assistant replies, plain text for user messages
function ChatMessage({ role, text }) {
  const className = role === 'user' ? 'chat-msg chat-msg-user' : 'chat-msg chat-msg-assistant';

  return (
    <div className={className}>
      {role === 'assistant' ? (
        <MarkdownText text={text} />
      ) : (
        <p className="chat-msg-text">{text}</p>
      )}
    </div>
  );
}

export default ChatMessage;
