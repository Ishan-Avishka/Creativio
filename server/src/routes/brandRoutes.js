import { Router } from 'express';
import {
  addFavorite,
  deleteFavorite,
  deleteHistory,
  generateNames,
  listFavorites,
  listHistory,
} from '../controllers/brandController.js';

const router = Router();

router.post('/generate', generateNames);
router.get('/history', listHistory);
router.delete('/history/:id', deleteHistory);
router.get('/favorites', listFavorites);
router.post('/favorites', addFavorite);
router.delete('/favorites/:id', deleteFavorite);

export default router;
