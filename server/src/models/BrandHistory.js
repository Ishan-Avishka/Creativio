import mongoose from 'mongoose';

const suggestionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    nameLower: { type: String, default: '' },
    score: { type: Number, default: 0 },
    domainAvailable: { type: Boolean, default: null },
  },
  { _id: false }
);

const brandHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    keywords: { type: [String], default: [] },
    keywordString: { type: String, default: '' },
    suggestions: { type: [suggestionSchema], default: [] },
  },
  { timestamps: true }
);

brandHistorySchema.index({ user: 1, createdAt: -1 });
brandHistorySchema.index({ keywordString: 1 });

export default mongoose.model('BrandHistory', brandHistorySchema);
