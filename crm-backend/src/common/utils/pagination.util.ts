// ============================================================
// PAGINATION UTILITY
// ============================================================

import { PaginationMeta } from '../interfaces/pagination.interface';

export function getPaginationMeta(
  total: number,
  page: number,
  limit: number,
): PaginationMeta {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export function getPaginationSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}
