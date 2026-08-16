import express, { Express } from 'express';
import cors from 'cors';
import { rateLimitMiddleware } from './middleware/rate-limit';
import { requestTracker } from './middleware/request-tracker';
import { errorHandler } from './middleware/error-handler';
import apiRouter from './routes';

export function createApp(): Express {
  const app: Express = express();

  // Security and utilities
  app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }));
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestTracker);
  app.use(rateLimitMiddleware);

  // Mount API
  app.use('/api', apiRouter);

  // Health root alias
  app.get('/health', (_req, res) => res.json({ status: 'healthy', timestamp: new Date().toISOString() }));

  // Centralized Error Handling
  app.use(errorHandler);

  return app;
}

export default createApp();
