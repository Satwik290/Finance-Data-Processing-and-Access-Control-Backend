import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { config } from '../config';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let error = { ...err };
  error.message = err.message;
  
  // Custom Operational Errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  // Zod Validation Errors
  if (err instanceof ZodError) {
    const message = err.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
    return res.status(400).json({
      status: 'fail',
      message: 'Validation Error',
      errors: message,
    });
  }

  // Prisma Errors (simplified for typical cases)
  if (err.code === 'P2002') {
    return res.status(409).json({
      status: 'fail',
      message: 'Duplicate field value entered',
    });
  }
  
  if (err.code === 'P2025') {
    return res.status(404).json({
      status: 'fail',
      message: 'Record not found',
    });
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'fail',
      message: 'Invalid token. Please log in again!',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'fail',
      message: 'Your token has expired! Please log in again.',
    });
  }

  // Default Fallback
  console.error('ERROR 💥:', err);
  const statusCode = error.statusCode || 500;
  
  res.status(statusCode).json({
    status: 'error',
    message: config.NODE_ENV === 'development' ? err.message : 'Internal Server Error',
    ...(config.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
