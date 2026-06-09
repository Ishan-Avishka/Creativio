import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  addFavorite,
  deleteFavorite,
  deleteHistory,
  generateNames,
  listFavorites,
  listHistory,
} from '../controllers/brandController.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/generate',
  optionalAuth,
  [
    body('keywords')
      .optional({ values: 'falsy' })
      .isString()
      .withMessage('Keywords must be a string')
      .isLength({ max: 500 })
      .withMessage('Keywords must be under 500 characters'),
  ],
  handleValidationErrors,
  generateNames
);

router.get('/history', optionalAuth, listHistory);

router.delete('/history/:id', optionalAuth, deleteHistory);

router.get('/favorites', optionalAuth, listFavorites);

router.post(
  '/favorites',
  optionalAuth,
  [
    body('name')
      .isString()
      .withMessage('Name is required')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Name must be 1-100 characters'),
  ],
  handleValidationErrors,
  addFavorite
);

router.delete('/favorites/:id', optionalAuth, deleteFavorite);

export default router;
