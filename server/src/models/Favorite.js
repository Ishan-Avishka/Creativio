import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    sourceHistoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BrandHistory',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Favorite', favoriteSchema);
