import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import brandRoutes from './routes/brandRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later' },
});
app.use('/api/', apiLimiter);

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many auth attempts, please try again later' },
});
app.use('/api/auth/', authLimiter);

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/brand-names', brandRoutes);

app.use((_request, response) => {
  response.status(404).json({
    error: { message: 'Route not found', code: 'NOT_FOUND' },
  });
});

app.use((error, _request, response, _next) => {
  console.error('Unhandled error:', error);

  if (error.name === 'ValidationError') {
    return response.status(400).json({
      error: { message: error.message, code: 'VALIDATION_ERROR' },
    });
  }

  if (error.name === 'CastError') {
    return response.status(400).json({
      error: { message: 'Invalid ID format', code: 'INVALID_ID' },
    });
  }

  const status = error.statusCode || response.statusCode || 500;
  response.status(status >= 400 && status < 600 ? status : 500).json({
    error: {
      message: status === 500 ? 'Server error' : error.message,
      code: status === 500 ? 'SERVER_ERROR' : 'ERROR',
    },
  });
});

export default app;
