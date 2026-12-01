const mongoose = require('mongoose');

// Schema for user helpfulness feedback on a documentation topic
const feedbackSchema = new mongoose.Schema(
  {
    docId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doc',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    helpful: {
      type: Boolean,
      required: true,
    },
    comment: {
      type: String,
      maxlength: 300,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Ensure each user can only have one feedback vote per doc
feedbackSchema.index({ docId: 1, userId: 1 }, { unique: true });

const Feedback = mongoose.model('Feedback', feedbackSchema);

module.exports = Feedback;

