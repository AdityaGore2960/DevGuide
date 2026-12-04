const mongoose = require('mongoose');
const User = require('../models/User');
const Doc = require('../models/Doc');

// Toggle a doc in the logged-in user's completedDocs list
async function toggleProgress(req, res) {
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
    const existingIndex = user.completedDocs.findIndex(function (id) {
      return id.toString() === docId;
    });

    let completed = false;
    if (existingIndex !== -1) {
      user.completedDocs.splice(existingIndex, 1);
    } else {
      user.completedDocs.push(doc._id);
      completed = true;
    }

    await user.save();
    res.json({ completed: completed });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update progress' });
  }
}

// Return completed slugs and per-category completion counts for the logged-in user
async function getProgress(req, res) {
  try {
    const user = await User.findById(req.user._id);
    const allDocs = await Doc.find().select('slug category');

    const completedSet = {};
    for (let i = 0; i < user.completedDocs.length; i++) {
      completedSet[user.completedDocs[i].toString()] = true;
    }

    const completedSlugs = [];
    const totals = {};
    const completedCounts = {};

    for (let i = 0; i < allDocs.length; i++) {
      const doc = allDocs[i];
      const cat = doc.category;
      totals[cat] = (totals[cat] || 0) + 1;
      if (!completedCounts[cat]) {
        completedCounts[cat] = 0;
      }
      if (completedSet[doc._id.toString()]) {
        completedSlugs.push(doc.slug);
        completedCounts[cat] = completedCounts[cat] + 1;
      }
    }

    const categoryNames = Object.keys(totals).sort();
    const perCategory = [];
    for (let i = 0; i < categoryNames.length; i++) {
      const cat = categoryNames[i];
      perCategory.push({
        category: cat,
        completed: completedCounts[cat] || 0,
        total: totals[cat],
      });
    }

    res.json({ completedSlugs: completedSlugs, perCategory: perCategory });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load progress' });
  }
}

module.exports = {
  toggleProgress,
  getProgress,
};

