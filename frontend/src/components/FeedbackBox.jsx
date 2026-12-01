import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFeedback, sendFeedback } from '../api';
import './FeedbackBox.css';

// Feedback widget at the bottom of DocPage for helpfulness voting
function FeedbackBox({ docId, user }) {
  const [helpfulCount, setHelpfulCount] = useState(0);
  const [notHelpfulCount, setNotHelpfulCount] = useState(0);
  const [myVote, setMyVote] = useState(null);
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  // Load feedback counts and current user's vote when docId or user changes
  useEffect(function () {
    if (!docId) {
      return;
    }

    async function loadFeedback() {
      setError('');
      try {
        const data = await getFeedback(docId);
        setHelpfulCount(data.helpfulCount);
        setNotHelpfulCount(data.notHelpfulCount);
        setMyVote(data.myVote);
      } catch (err) {
        setError('Could not load feedback.');
      }
    }

    loadFeedback();
  }, [docId, user]);

  // Submit a Yes or No vote
  async function handleVoteClick(helpful) {
    setError('');
    setSavedMsg('');
    try {
      const data = await sendFeedback(docId, helpful, helpful ? '' : comment);
      setHelpfulCount(data.helpfulCount);
      setNotHelpfulCount(data.notHelpfulCount);
      setMyVote(data.myVote);
      setShowComment(!helpful);
      if (helpful) {
        setComment('');
      }
    } catch (err) {
      setError('Could not save your vote.');
    }
  }

  // Submit optional comment after clicking No
  async function handleCommentSubmit(event) {
    event.preventDefault();
    setError('');
    setSavedMsg('');
    try {
      const data = await sendFeedback(docId, false, comment);
      setHelpfulCount(data.helpfulCount);
      setNotHelpfulCount(data.notHelpfulCount);
      setMyVote(data.myVote);
      setSavedMsg('Thanks for your feedback!');
    } catch (err) {
      setError('Could not save comment.');
    }
  }

  return (
    <section className="feedback-box">
      <div className="feedback-row">
        <span className="feedback-label">Was this helpful?</span>
        {user ? (
          <>
            <button
              type="button"
              className={myVote === true ? 'feedback-btn active' : 'feedback-btn'}
              onClick={function () { handleVoteClick(true); }}
            >
              Yes
            </button>
            <button
              type="button"
              className={myVote === false ? 'feedback-btn active' : 'feedback-btn'}
              onClick={function () { handleVoteClick(false); }}
            >
              No
            </button>
          </>
        ) : (
          <span className="bookmark-hint">
            <Link to="/login">Log in</Link> to give feedback
          </span>
        )}
      </div>

      <p className="feedback-counts">
        {helpfulCount} found this helpful ({notHelpfulCount} did not)
      </p>

      {user && showComment && (
        <form className="feedback-comment-form" onSubmit={handleCommentSubmit}>
          <input
            type="text"
            className="feedback-comment-input"
            placeholder="Optional: tell us what was missing (max 300 chars)"
            aria-label="Feedback comment"
            maxLength={300}
            value={comment}
            onChange={function (e) { setComment(e.target.value); }}
          />
          <button type="submit" className="feedback-btn">
            Send Comment
          </button>
        </form>
      )}

      {savedMsg && <p className="feedback-saved">{savedMsg}</p>}
      {error && <p className="error-text">{error}</p>}
    </section>
  );
}

export default FeedbackBox;

