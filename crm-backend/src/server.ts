// ============================================================
// SERVER ENTRY POINT
// ============================================================

import app from './app';
import { env } from './config/env.config';
import { connectDatabase, disconnectDatabase } from './database/prisma/prisma.client';
import { logger } from './config/logger.config';

async function bootstrap() {
  try {
    await connectDatabase();

    const server = app.listen(env.node.port, () => {
      logger.info(`🚀 CRM Server ishga tushdi: http://localhost:${env.node.port}`);
      logger.info(`📖 API: http://localhost:${env.node.port}/api/v1`);
      logger.info(`🌍 Environment: ${env.node.env}`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`${signal} qabul qilindi. Server yopilmoqda...`);
      server.close(async () => {
        await disconnectDatabase();
        logger.info('Server yopildi');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection:', reason);
      process.exit(1);
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });
  } catch (error) {
    logger.error('Server ishga tushishda xato:', error);
    process.exit(1);
  }
}

bootstrap();
