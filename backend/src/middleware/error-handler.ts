import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  const requestId = req.headers['x-request-id'] || 'req-unknown';
  console.error(`[ErrorHandler][${requestId}] Error handling ${req.method} ${req.url}:`, err);

  const statusCode = (err as { status?: number }).status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: {
      message,
      statusCode,
      requestId,
      timestamp: new Date().toISOString(),
    },
  });
}
