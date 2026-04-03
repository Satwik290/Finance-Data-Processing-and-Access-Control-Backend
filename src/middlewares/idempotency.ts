import { Request, Response, NextFunction } from 'express';

// In-memory cache for simplicity
// In production, this should be backed by Redis
const idempotencyCache = new Map<string, any>();

export const checkIdempotency = (req: Request, res: Response, next: NextFunction) => {
  // Only apply to POST and PUT methods
  if (req.method !== 'POST' && req.method !== 'PUT') {
    return next();
  }

  const key = req.headers['idempotency-key'] as string;
  if (!key) {
    return next(); // Could also enforce requiring it: next(new AppError('Idempotency-Key header is required', 400));
  }

  if (idempotencyCache.has(key)) {
    const cachedResponse = idempotencyCache.get(key);
    return res.status(cachedResponse.statusCode).json(cachedResponse.body);
  }

  // Intercept res.json to cache the successful response
  const originalJson = res.json;
  
  res.json = function (body) {
    // Only cache successful status codes (2xx)
    if (res.statusCode >= 200 && res.statusCode < 300) {
      idempotencyCache.set(key, { statusCode: res.statusCode, body });
      
      // Cleanup after 24h to avoid memory leaks
      setTimeout(() => {
        idempotencyCache.delete(key);
      }, 24 * 60 * 60 * 1000);
    }
    
    return originalJson.call(this, body);
  };

  next();
};
