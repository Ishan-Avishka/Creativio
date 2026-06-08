import mongoose from 'mongoose';

const suggestionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    score: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const brandHistorySchema = new mongoose.Schema(
  {
    keywords: {
      type: [String],
      default: [],
    },
    keywordString: {
      type: String,
      default: '',
    },
    suggestions: {
      type: [suggestionSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('BrandHistory', brandHistorySchema);
