import mongoose from 'mongoose';
import BrandHistory from '../models/BrandHistory.js';
import Favorite from '../models/Favorite.js';
import generateBrandNames, { normalizeKeywords } from '../utils/generateBrandNames.js';

const isDatabaseReady = () => mongoose.connection.readyState === 1;

const generateNames = async (request, response, next) => {
  try {
    const keywords = request.body?.keywords;
    const normalizedKeywords = normalizeKeywords(keywords);
    const suggestions = generateBrandNames(normalizedKeywords);

    let history = null;

    if (isDatabaseReady()) {
      history = await BrandHistory.create({
        keywords: normalizedKeywords,
        keywordString: normalizedKeywords.join(', '),
        suggestions,
      });
    }

    response.status(201).json({
      message: 'Brand names generated successfully',
      keywords: normalizedKeywords,
      suggestions,
      historyId: history?._id || null,
    });
  } catch (error) {
    next(error);
  }
};

const listHistory = async (_request, response, next) => {
  try {
    if (!isDatabaseReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const history = await BrandHistory.find().sort({ createdAt: -1 }).limit(50);
    response.json(history);
  } catch (error) {
    next(error);
  }
};

const deleteHistory = async (request, response, next) => {
  try {
    if (!isDatabaseReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const history = await BrandHistory.findByIdAndDelete(request.params.id);

    if (!history) {
      return response.status(404).json({ message: 'History item not found' });
    }

    response.json({ message: 'History item deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const listFavorites = async (_request, response, next) => {
  try {
    if (!isDatabaseReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const favorites = await Favorite.find().sort({ createdAt: -1 });
    response.json(favorites);
  } catch (error) {
    next(error);
  }
};

const addFavorite = async (request, response, next) => {
  try {
    if (!isDatabaseReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const name = String(request.body?.name || '').trim();
    const keywords = normalizeKeywords(request.body?.keywords || []);
    const sourceHistoryId = request.body?.sourceHistoryId || null;

    if (!name) {
      return response.status(400).json({ message: 'A brand name is required' });
    }

    const existingFavorite = await Favorite.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (existingFavorite) {
      return response.status(409).json({ message: 'This brand name is already saved' });
    }

    const favorite = await Favorite.create({
      name,
      keywords,
      sourceHistoryId,
    });

    response.status(201).json(favorite);
  } catch (error) {
    next(error);
  }
};

const deleteFavorite = async (request, response, next) => {
  try {
    if (!isDatabaseReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const favorite = await Favorite.findByIdAndDelete(request.params.id);

    if (!favorite) {
      return response.status(404).json({ message: 'Favorite not found' });
    }

    response.json({ message: 'Favorite removed successfully' });
  } catch (error) {
    next(error);
  }
};

export { addFavorite, deleteFavorite, deleteHistory, generateNames, listFavorites, listHistory };
