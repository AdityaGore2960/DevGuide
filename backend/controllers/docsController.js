const mongoose = require('mongoose');
const Doc = require('../models/Doc');

const ALLOWED_CATEGORIES = ['html', 'css', 'javascript', 'react', 'nodejs', 'mongodb'];
const ALLOWED_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];
const ALLOWED_STATUSES = ['draft', 'published'];

// Estimate read time in minutes at ~200 words per minute (minimum 1)
function calculateReadTime(content) {
  const words = (content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

// List published docs with optional category, difficulty, and group filters
async function getDocs(req, res) {
  try {
    const filter = { status: { $ne: 'draft' } };
    if (req.query.category) {
      filter.category = req.query.category.toLowerCase();
    }
    if (req.query.difficulty) {
      filter.difficulty = req.query.difficulty.toLowerCase();
    }
    if (req.query.group) {
      filter.group = req.query.group.trim();
    }

    const docs = await Doc.find(filter)
      .select('title slug category summary difficulty group order readTimeMinutes')
      .sort({ group: 1, order: 1, title: 1 })
      .lean();

    res.set('Cache-Control', 'public, max-age=60');
    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load docs' });
  }
}

// List all docs (including drafts) for the admin table with pagination
async function getAdminDocs(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const total = await Doc.countDocuments();
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const docs = await Doc.find()
      .select('title slug category status difficulty group order')
      .sort({ category: 1, group: 1, order: 1, title: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({ docs: docs, total: total, page: page, totalPages: totalPages });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load admin docs' });
  }
}

// Escape special regex characters so user input is matched literally
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Search published docs using text index + regex fallback, with filters and pagination
async function searchDocs(req, res) {
  try {
    const query = (req.query.q || '').trim();
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const baseFilter = { status: { $ne: 'draft' } };
    if (req.query.category) {
      baseFilter.category = req.query.category.toLowerCase();
    }
    if (req.query.difficulty) {
      baseFilter.difficulty = req.query.difficulty.toLowerCase();
    }

    const selectFields = 'title slug category summary difficulty readTimeMinutes';
    const textResults = await Doc.find(
      { ...baseFilter, $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
      .select(selectFields)
      .sort({ score: { $meta: 'textScore' } })
      .lean();

    const merged = [];
    const seenIds = {};
    for (let i = 0; i < textResults.length; i++) {
      const idStr = textResults[i]._id.toString();
      seenIds[idStr] = true;
      merged.push(textResults[i]);
    }

    if (textResults.length < 5) {
      const regex = new RegExp(escapeRegex(query), 'i');
      const regexResults = await Doc.find({
        ...baseFilter,
        $or: [{ title: regex }, { tags: regex }, { summary: regex }],
      })
        .select(selectFields)
        .lean();

      for (let i = 0; i < regexResults.length; i++) {
        const idStr = regexResults[i]._id.toString();
        if (!seenIds[idStr]) {
          seenIds[idStr] = true;
          merged.push(regexResults[i]);
        }
      }
    }

    const total = merged.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIndex = (page - 1) * limit;
    const results = merged.slice(startIndex, startIndex + limit);

    res.json({ results: results, total: total, page: page, totalPages: totalPages });
  } catch (error) {
    res.status(500).json({ message: 'Search failed' });
  }
}

// Return each category along with its number of published docs
async function getCategories(req, res) {
  try {
    const counts = await Doc.aggregate([
      { $match: { status: { $ne: 'draft' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const result = [];
    for (let i = 0; i < counts.length; i++) {
      result.push({
        category: counts[i]._id,
        count: counts[i].count,
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load categories' });
  }
}

// Build a category -> group -> topics tree from published docs
async function getDocsTree(req, res) {
  try {
    const docs = await Doc.find({ status: { $ne: 'draft' } })
      .select('title slug category group order difficulty')
      .sort({ category: 1, order: 1, group: 1, title: 1 })
      .lean();

    const tree = [];
    for (let i = 0; i < docs.length; i++) {
      const doc = docs[i];
      const catName = doc.category;
      const groupName = doc.group || 'General';

      let catEntry = null;
      for (let c = 0; c < tree.length; c++) {
        if (tree[c].category === catName) {
          catEntry = tree[c];
          break;
        }
      }
      if (!catEntry) {
        catEntry = { category: catName, groups: [] };
        tree.push(catEntry);
      }

      let groupEntry = null;
      for (let g = 0; g < catEntry.groups.length; g++) {
        if (catEntry.groups[g].group === groupName) {
          groupEntry = catEntry.groups[g];
          break;
        }
      }
      if (!groupEntry) {
        groupEntry = { group: groupName, topics: [] };
        catEntry.groups.push(groupEntry);
      }

      groupEntry.topics.push({
        title: doc.title,
        slug: doc.slug,
        difficulty: doc.difficulty || 'beginner',
      });
    }

    res.set('Cache-Control', 'public, max-age=60');
    res.json(tree);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load docs tree' });
  }
}

// Return the 6 most-viewed published docs
async function getPopularDocs(req, res) {
  try {
    const docs = await Doc.find({ status: { $ne: 'draft' } })
      .select('title slug category summary difficulty')
      .sort({ views: -1, title: 1 })
      .limit(6)
      .lean();
    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load popular docs' });
  }
}

// Return the 6 most recently created published docs
async function getLatestDocs(req, res) {
  try {
    const docs = await Doc.find({ status: { $ne: 'draft' } })
      .select('title slug category summary difficulty')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();
    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load latest docs' });
  }
}

// Get a single published doc by its slug and increment its views
async function getDocBySlug(req, res) {
  try {
    const slug = req.params.slug.toLowerCase();
    const doc = await Doc.findOne({ slug: slug, status: { $ne: 'draft' } });

    if (!doc) {
      return res.status(404).json({ message: 'Doc not found' });
    }

    try {
      await Doc.updateOne({ _id: doc._id }, { $inc: { views: 1 } });
    } catch (viewError) {
      // Ignore view counter failures
    }

    res.json(doc);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load doc' });
  }
}

// Get any doc (including drafts) by slug for admin editing
async function getAdminDocBySlug(req, res) {
  try {
    const slug = req.params.slug.toLowerCase();
    const doc = await Doc.findOne({ slug: slug });

    if (!doc) {
      return res.status(404).json({ message: 'Doc not found' });
    }

    res.json(doc);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load doc' });
  }
}

// Validate required doc fields, slug format, difficulty, and status
function validateDocInput(body) {
  const title = (body.title || '').trim();
  const slug = (body.slug || '').trim().toLowerCase();
  const category = (body.category || '').trim().toLowerCase();
  const content = (body.content || '').trim();
  const difficulty = (body.difficulty || 'beginner').trim().toLowerCase();
  const status = (body.status || 'published').trim().toLowerCase();

  if (!title) {
    return 'Title is required';
  }
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return 'Slug must use only lowercase letters, numbers, and hyphens';
  }
  if (!ALLOWED_CATEGORIES.includes(category)) {
    return 'Valid category is required';
  }
  if (!content) {
    return 'Content is required';
  }
  if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
    return 'Invalid difficulty level';
  }
  if (!ALLOWED_STATUSES.includes(status)) {
    return 'Invalid status';
  }
  return '';
}

// Build normalized doc fields from request body
function buildDocFields(body) {
  const content = body.content.trim();
  return {
    title: body.title.trim(),
    slug: body.slug.trim().toLowerCase(),
    category: body.category.trim().toLowerCase(),
    summary: (body.summary || '').trim(),
    content: content,
    syntax: body.syntax || '',
    examples: Array.isArray(body.examples) ? body.examples : [],
    commonMistakes: Array.isArray(body.commonMistakes) ? body.commonMistakes : [],
    keyPoints: Array.isArray(body.keyPoints) ? body.keyPoints : [],
    tags: Array.isArray(body.tags) ? body.tags : [],
    relatedTopics: Array.isArray(body.relatedTopics) ? body.relatedTopics : [],
    difficulty: (body.difficulty || 'beginner').trim().toLowerCase(),
    group: (body.group || '').trim(),
    order: Number(body.order) || 0,
    readTimeMinutes: calculateReadTime(content),
    status: (body.status || 'published').trim().toLowerCase(),
  };
}

// Create a new documentation topic (admin only)
async function createDoc(req, res) {
  try {
    const validationError = validateDocInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const fields = buildDocFields(req.body);
    const existing = await Doc.findOne({ slug: fields.slug });
    if (existing) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const doc = await Doc.create(fields);
    res.status(201).json(doc);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create doc' });
  }
}

// Update an existing documentation topic by ID (admin only)
async function updateDoc(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid doc ID' });
    }
    const validationError = validateDocInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const fields = buildDocFields(req.body);
    const duplicate = await Doc.findOne({ slug: fields.slug, _id: { $ne: req.params.id } });
    if (duplicate) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const updated = await Doc.findByIdAndUpdate(
      req.params.id,
      fields,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Doc not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update doc' });
  }
}

// Delete a documentation topic by ID (admin only)
async function deleteDoc(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid doc ID' });
    }
    const deleted = await Doc.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Doc not found' });
    }
    res.json({ message: 'Doc deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete doc' });
  }
}

module.exports = {
  getDocs,
  getAdminDocs,
  searchDocs,
  getCategories,
  getDocsTree,
  getPopularDocs,
  getLatestDocs,
  getDocBySlug,
  getAdminDocBySlug,
  createDoc,
  updateDoc,
  deleteDoc,
};
