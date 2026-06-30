// ============================================================
// ACTIVITY LOG UTILITY
// Har bir muhim amaldan keyin chaqiriladi
// ============================================================

import { Request } from 'express';
import { EntityType } from '@prisma/client';
import { prisma } from '../../database/prisma/prisma.client';
import { logger } from '../../config/logger.config';

interface LogActivityParams {
  userId?: string;
  action: string;
  entityType?: EntityType;
  entityId?: string;
  description?: string;
  req?: Request;
  meta?: Record<string, unknown>;
}

export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType ?? null,
        entityId: params.entityId ?? null,
        description: params.description ?? null,
        ipAddress: params.req
          ? (params.req.headers['x-forwarded-for'] as string)?.split(',')[0] ??
            params.req.socket.remoteAddress ??
            null
          : null,
        userAgent: params.req?.headers['user-agent'] ?? null,
        meta: params.meta ?? null,
      },
    });
  } catch (err) {
    // Activity log xatosi asosiy jarayonni to'xtatamaslik kerak
    logger.error('Activity log yozishda xato:', err);
  }
}
