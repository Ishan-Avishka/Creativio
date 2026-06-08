import cors from 'cors';
import express from 'express';
import brandRoutes from './routes/brandRoutes.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/brand-names', brandRoutes);

app.use((_request, response) => {
  response.status(404).json({ message: 'Route not found' });
});

app.use((error, _request, response, _next) => {
  const statusCode = response.statusCode && response.statusCode !== 200 ? response.statusCode : 500;
  response.status(statusCode).json({
    message: error.message || 'Server error',
  });
});

export default app;
