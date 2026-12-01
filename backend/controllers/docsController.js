const Doc = require('../models/Doc');

// List docs (with optional category filter), returning basic fields sorted by title
async function getDocs(req, res) {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category.toLowerCase();
    }

    const docs = await Doc.find(filter)
      .select('title slug category summary')
      .sort({ title: 1 });

    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load docs' });
  }
}

// Search docs using the MongoDB text index (max 20 results)
async function searchDocs(req, res) {
  try {
    const query = (req.query.q || '').trim();
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const docs = await Doc.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
      .select('title slug category summary')
      .sort({ score: { $meta: 'textScore' } })
      .limit(20);

    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: 'Search failed' });
  }
}

// Return each category along with its number of docs
async function getCategories(req, res) {
  try {
    const counts = await Doc.aggregate([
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

// Get a single full doc by its slug
async function getDocBySlug(req, res) {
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

// Validate required doc fields and slug format
function validateDocInput(body) {
  const title = (body.title || '').trim();
  const slug = (body.slug || '').trim().toLowerCase();
  const category = (body.category || '').trim().toLowerCase();
  const content = (body.content || '').trim();
  const allowedCategories = ['html', 'css', 'javascript', 'react', 'nodejs', 'mongodb'];

  if (!title) {
    return 'Title is required';
  }
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return 'Slug must use only lowercase letters, numbers, and hyphens';
  }
  if (!allowedCategories.includes(category)) {
    return 'Valid category is required';
  }
  if (!content) {
    return 'Content is required';
  }
  return '';
}

// Create a new documentation topic (admin only)
async function createDoc(req, res) {
  try {
    const validationError = validateDocInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const slug = req.body.slug.trim().toLowerCase();
    const existing = await Doc.findOne({ slug: slug });
    if (existing) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const doc = await Doc.create({
      title: req.body.title.trim(),
      slug: slug,
      category: req.body.category.trim().toLowerCase(),
      summary: (req.body.summary || '').trim(),
      content: req.body.content.trim(),
      syntax: req.body.syntax || '',
      examples: Array.isArray(req.body.examples) ? req.body.examples : [],
      commonMistakes: Array.isArray(req.body.commonMistakes) ? req.body.commonMistakes : [],
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      relatedTopics: Array.isArray(req.body.relatedTopics) ? req.body.relatedTopics : [],
    });

    res.status(201).json(doc);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create doc' });
  }
}

// Update an existing documentation topic by ID (admin only)
async function updateDoc(req, res) {
  try {
    const validationError = validateDocInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const slug = req.body.slug.trim().toLowerCase();
    const duplicate = await Doc.findOne({ slug: slug, _id: { $ne: req.params.id } });
    if (duplicate) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const updated = await Doc.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title.trim(),
        slug: slug,
        category: req.body.category.trim().toLowerCase(),
        summary: (req.body.summary || '').trim(),
        content: req.body.content.trim(),
        syntax: req.body.syntax || '',
        examples: Array.isArray(req.body.examples) ? req.body.examples : [],
        commonMistakes: Array.isArray(req.body.commonMistakes) ? req.body.commonMistakes : [],
        tags: Array.isArray(req.body.tags) ? req.body.tags : [],
        relatedTopics: Array.isArray(req.body.relatedTopics) ? req.body.relatedTopics : [],
      },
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
  searchDocs,
  getCategories,
  getDocBySlug,
  createDoc,
  updateDoc,
  deleteDoc,
};

