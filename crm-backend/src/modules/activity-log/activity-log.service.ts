import { prisma } from '../../database/prisma/prisma.client';
import { getPaginationMeta, getPaginationSkip } from '../../common/utils/pagination.util';
import { z } from 'zod';

export const activityLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  userId: z.string().optional(),
  entityType: z.enum(['CUSTOMER', 'DEAL', 'TASK', 'MEETING', 'USER', 'FILE', 'ROLE', 'PERMISSION']).optional(),
  search: z.string().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export type ActivityLogQueryDto = z.infer<typeof activityLogQuerySchema>;

export class ActivityLogService {
  async findAll(query: ActivityLogQueryDto) {
    const skip = getPaginationSkip(query.page, query.limit);

    const where: any = {
      ...(query.userId ? { userId: query.userId } : {}),
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.from || query.to
        ? { createdAt: { ...(query.from ? { gte: query.from } : {}), ...(query.to ? { lte: query.to } : {}) } }
        : {}),
      ...(query.search
        ? { OR: [{ action: { contains: query.search, mode: 'insensitive' } }, { description: { contains: query.search, mode: 'insensitive' } }] }
        : {}),
    };

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
      }),
      prisma.activityLog.count({ where }),
    ]);

    return { data: logs, meta: getPaginationMeta(total, query.page, query.limit) };
  }
}

export const activityLogService = new ActivityLogService();
