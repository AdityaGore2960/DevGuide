const mongoose = require('mongoose');

// Schema for a documentation topic in DevGuide
const docSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['html', 'css', 'javascript', 'react', 'nodejs', 'mongodb'],
    },
    summary: {
      type: String,
      default: '',
    },
    content: {
      type: String,
      default: '',
    },
    syntax: {
      type: String,
      default: '',
    },
    examples: [
      {
        title: { type: String },
        code: { type: String },
        output: { type: String },
      },
    ],
    commonMistakes: [String],
    tags: [String],
    relatedTopics: [String],
  },
  {
    timestamps: true,
  }
);

// Enable full-text search across key documentation fields
docSchema.index({
  title: 'text',
  summary: 'text',
  tags: 'text',
  content: 'text',
});

const Doc = mongoose.model('Doc', docSchema);

module.exports = Doc;

