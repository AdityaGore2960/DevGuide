const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const Doc = require('../models/Doc');

// Helper to count helpful/not-helpful votes for a doc
async function getVoteCounts(docId) {
  const helpfulCount = await Feedback.countDocuments({ docId: docId, helpful: true });
  const notHelpfulCount = await Feedback.countDocuments({ docId: docId, helpful: false });
  return { helpfulCount, notHelpfulCount };
}

// Create or update a logged-in user's feedback vote for a doc
async function submitFeedback(req, res) {
  try {
    const docId = req.params.docId;
    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({ message: 'Invalid doc ID' });
    }
    const helpful = req.body.helpful;
    const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';

    if (typeof helpful !== 'boolean') {
      return res.status(400).json({ message: 'helpful must be true or false' });
    }
    if (comment.length > 300) {
      return res.status(400).json({ message: 'Comment must be 300 characters or less' });
    }

    const doc = await Doc.findById(docId);
    if (!doc) {
      return res.status(404).json({ message: 'Doc not found' });
    }

    await Feedback.findOneAndUpdate(
      { docId: docId, userId: req.user._id },
      { helpful: helpful, comment: comment },
      { new: true, upsert: true, runValidators: true }
    );

    const counts = await getVoteCounts(docId);
    res.json({
      helpfulCount: counts.helpfulCount,
      notHelpfulCount: counts.notHelpfulCount,
      myVote: helpful,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save feedback' });
  }
}

// Get feedback counts and the current user's vote (if logged in)
async function getFeedback(req, res) {
  try {
    const docId = req.params.docId;
    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({ message: 'Invalid doc ID' });
    }
    const counts = await getVoteCounts(docId);

    let myVote = null;
    if (req.user) {
      const existing = await Feedback.findOne({ docId: docId, userId: req.user._id });
      if (existing) {
        myVote = existing.helpful;
      }
    }

    res.json({
      helpfulCount: counts.helpfulCount,
      notHelpfulCount: counts.notHelpfulCount,
      myVote: myVote,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load feedback' });
  }
}

module.exports = {
  submitFeedback,
  getFeedback,
};

