const mongoose = require('mongoose');
const User = require('../models/User');
const Doc = require('../models/Doc');

// Return all bookmarked docs for the logged-in user
async function getBookmarks(req, res) {
  try {
    const user = await User.findById(req.user._id).populate(
      'bookmarks',
      'title slug category summary'
    );
    res.json(user ? user.bookmarks : []);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load bookmarks' });
  }
}

// Toggle a doc in the logged-in user's bookmarks list
async function toggleBookmark(req, res) {
  try {
    const docId = req.params.docId;
    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({ message: 'Invalid doc ID' });
    }
    const doc = await Doc.findById(docId);
    if (!doc) {
      return res.status(404).json({ message: 'Doc not found' });
    }

    const user = await User.findById(req.user._id);
    const existingIndex = user.bookmarks.findIndex(function (id) {
      return id.toString() === docId;
    });

    let bookmarked = false;
    if (existingIndex !== -1) {
      user.bookmarks.splice(existingIndex, 1);
    } else {
      user.bookmarks.push(doc._id);
      bookmarked = true;
    }

    await user.save();
    res.json({ bookmarked: bookmarked, bookmarks: user.bookmarks });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update bookmark' });
  }
}

module.exports = {
  getBookmarks,
  toggleBookmark,
};

