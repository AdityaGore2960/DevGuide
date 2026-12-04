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
    keyPoints: [String],
    quiz: [
      {
        question: { type: String },
        options: [String],
        correctIndex: { type: Number },
        explanation: { type: String },
      },
    ],
    tags: [String],
    relatedTopics: [String],
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    group: {
      type: String,
      default: '',
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    readTimeMinutes: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    views: {
      type: Number,
      default: 0,
    },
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

