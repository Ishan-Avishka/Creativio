import mongoose from 'mongoose';
import BrandHistory from '../models/BrandHistory.js';
import Favorite from '../models/Favorite.js';
import generateBrandNames, { normalizeKeywords } from '../utils/generateBrandNames.js';

const isDBReady = () => mongoose.connection.readyState === 1;

export const generateNames = async (request, response, next) => {
  try {
    const input = request.body?.keywords;
    const normalized = normalizeKeywords(input);
    const result = await generateBrandNames(normalized);
    const { names } = result;

    const enrichedSuggestions = names.map((n) => ({
      name: n.name,
      nameLower: n.nameLower || n.name.toLowerCase(),
      score: n.score,
      domainAvailable: n.domainAvailable ?? null,
      domains: n.domains || null,
    }));

    let history = null;

    if (isDBReady()) {
      history = await BrandHistory.create({
        user: request.userId || null,
        keywords: normalized,
        keywordString: normalized.join(', '),
        suggestions: enrichedSuggestions,
      });
    }

    response.status(201).json({
      keywords: normalized,
      suggestions: enrichedSuggestions,
      historyId: history?._id || null,
    });
  } catch (error) {
    next(error);
  }
};

export const listHistory = async (request, response, next) => {
  try {
    if (!isDBReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const filter = request.userId ? { user: request.userId } : {};
    const history = await BrandHistory.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);
    response.json(history);
  } catch (error) {
    next(error);
  }
};

export const deleteHistory = async (request, response, next) => {
  try {
    if (!isDBReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const filter = { _id: request.params.id };
    if (request.userId) filter.user = request.userId;

    const history = await BrandHistory.findOneAndDelete(filter);

    if (!history) {
      return response.status(404).json({ message: 'History item not found' });
    }

    response.json({ message: 'History item deleted' });
  } catch (error) {
    next(error);
  }
};

export const listFavorites = async (request, response, next) => {
  try {
    if (!isDBReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const filter = request.userId ? { user: request.userId } : {};
    const favorites = await Favorite.find(filter).sort({ createdAt: -1 });
    response.json(favorites);
  } catch (error) {
    next(error);
  }
};

export const addFavorite = async (request, response, next) => {
  try {
    if (!isDBReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const name = String(request.body?.name || '').trim();
    if (!name) {
      return response.status(400).json({ message: 'A brand name is required' });
    }
    if (name.length > 100) {
      return response.status(400).json({ message: 'Brand name is too long' });
    }

    const nameLower = name.toLowerCase();
    const keywords = Array.isArray(request.body?.keywords)
      ? request.body.keywords
      : String(request.body?.keywords || '').split(',').map((k) => k.trim()).filter(Boolean);

    const sourceHistoryId = request.body?.sourceHistoryId || null;

    const filter = { nameLower };
    if (request.userId) filter.user = request.userId;

    const existing = await Favorite.findOne(filter);
    if (existing) {
      return response.status(409).json({ message: 'This brand name is already saved' });
    }

    const favorite = await Favorite.create({
      user: request.userId || null,
      name,
      nameLower,
      keywords,
      sourceHistoryId,
    });

    response.status(201).json(favorite);
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'This brand name is already saved' });
    }
    next(error);
  }
};

export const deleteFavorite = async (request, response, next) => {
  try {
    if (!isDBReady()) {
      return response.status(503).json({ message: 'MongoDB is not connected' });
    }

    const filter = { _id: request.params.id };
    if (request.userId) filter.user = request.userId;

    const favorite = await Favorite.findOneAndDelete(filter);

    if (!favorite) {
      return response.status(404).json({ message: 'Favorite not found' });
    }

    response.json({ message: 'Favorite removed' });
  } catch (error) {
    next(error);
  }
};
