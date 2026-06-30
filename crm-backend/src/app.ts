// ============================================================
// EXPRESS APP — barcha middleware va routelar shu yerda
// ============================================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import path from 'path';

import { env } from './config/env.config';
import { errorMiddleware } from './common/middlewares/error.middleware';
import { logger } from './config/logger.config';

// Routes
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import rolesRoutes from './modules/roles/roles.routes';
import customersRoutes from './modules/customers/customers.routes';
import dealsRoutes from './modules/deals/deals.routes';
import tasksRoutes from './modules/tasks/tasks.routes';
import meetingsRoutes from './modules/meetings/meetings.routes';
import reportsRoutes from './modules/reports/reports.routes';
import activityLogRoutes from './modules/activity-log/activity-log.routes';
import filesRoutes from './modules/files/files.routes';

const app = express();

// ---- Security ----
app.use(helmet());
app.use(cors({
  origin: env.node.frontendUrl,
  credentials: true,
}));

// ---- Parsing ----
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());

// ---- Logging ----
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
  skip: () => env.node.env === 'test',
}));

// ---- Static files (uploads) ----
app.use('/uploads', express.static(path.join(process.cwd(), env.upload.dir)));

// ---- Health check ----
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: env.node.env });
});

// ---- API Routes ----
const API = '/api/v1';
app.use(`${API}/auth`, authRoutes);
app.use(`${API}/users`, usersRoutes);
app.use(`${API}/roles`, rolesRoutes);
app.use(`${API}/customers`, customersRoutes);
app.use(`${API}/deals`, dealsRoutes);
app.use(`${API}/tasks`, tasksRoutes);
app.use(`${API}/meetings`, meetingsRoutes);
app.use(`${API}/reports`, reportsRoutes);
app.use(`${API}/activity-logs`, activityLogRoutes);
app.use(`${API}/files`, filesRoutes);

// ---- 404 handler ----
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Bu endpoint mavjud emas' },
  });
});

// ---- Global Error Handler ----
app.use(errorMiddleware);

export default app;
