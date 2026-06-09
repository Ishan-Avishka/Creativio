import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    name: { type: String, required: true, trim: true },
    nameLower: { type: String, default: '' },
    keywords: { type: [String], default: [] },
    sourceHistoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BrandHistory',
      default: null,
    },
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, nameLower: 1 }, { unique: true });
favoriteSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Favorite', favoriteSchema);
