import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, verify } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  [
    body('username')
      .isString()
      .trim()
      .isLength({ min: 2, max: 30 })
      .withMessage('Username must be 2-30 characters'),
    body('password')
      .isString()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  handleValidationErrors,
  register
);

router.post(
  '/login',
  [
    body('username').isString().trim().notEmpty().withMessage('Username is required'),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  login
);

router.get('/verify', requireAuth, verify);

export default router;
