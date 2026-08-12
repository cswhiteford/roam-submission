import express from 'express';
import cors from 'cors';
import { staysRouter } from './routes/stays.js';
import { reviewsRouter } from './routes/reviews.js';
import { bookingsRouter, availabilityRouter } from './routes/bookings.js';
import { authRouter } from './routes/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Minimal request logging (stands in for real observability tooling).
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
    });
    next();
  });

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/auth', authRouter);
  app.use('/stays', staysRouter);
  app.use('/stays/:stayId/reviews', reviewsRouter);
  app.use('/stays/:stayId/availability', availabilityRouter);
  app.use('/bookings', bookingsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
