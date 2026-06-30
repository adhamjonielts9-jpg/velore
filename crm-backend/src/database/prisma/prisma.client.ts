// ============================================================
// PRISMA CLIENT — Singleton pattern
// Development da hot-reload muammosini oldini oladi
// ============================================================

import { PrismaClient } from '@prisma/client';
import { env } from '../../config/env.config';
import { logger } from '../../config/logger.config';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      env.node.env === 'development'
        ? ['query', 'warn', 'error']
        : ['warn', 'error'],
  });

if (env.node.env !== 'production') {
  globalForPrisma.prisma = prisma;
}

export async function connectDatabase(): Promise<void> {
  await prisma.$connect();
  logger.info('✅ Database connected');
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
  logger.info('Database disconnected');
}
