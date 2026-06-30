// ============================================================
// GLOBAL ERROR HANDLER MIDDLEWARE
// Barcha xatolar shu yerda ushlanadi va standart formatda qaytariladi
// ============================================================

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/app.error';
import { logger } from '../../config/logger.config';
import { env } from '../../config/env.config';

export function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Zod validation xatosi
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Kiritilgan ma\'lumotlar noto\'g\'ri',
        details: err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      },
    });
    return;
  }

  // Custom App xatosi
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  // Kutilmagan xato — logga yoziladi
  logger.error('Unexpected error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: env.node.env === 'production'
        ? 'Server xatosi yuz berdi'
        : err.message,
    },
  });
}
