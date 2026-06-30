// ============================================================
// RESPONSE UTILITY — Standart API response formatlari
// ============================================================

import { Response } from 'express';
import { PaginationMeta } from '../interfaces/pagination.interface';

export function sendSuccess<T>(
  res: Response,
  data: T,
  message?: string,
  statusCode = 200,
): void {
  res.status(statusCode).json({
    success: true,
    ...(message ? { message } : {}),
    data,
  });
}

export function sendPaginated<T>(
  res: Response,
  data: T[],
  meta: PaginationMeta,
): void {
  res.status(200).json({
    success: true,
    data,
    meta,
  });
}

export function sendCreated<T>(res: Response, data: T, message?: string): void {
  sendSuccess(res, data, message, 201);
}
