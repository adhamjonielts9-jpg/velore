import { Router } from 'express';
import { reportsController } from './reports.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requirePermission } from '../../common/middlewares/permission.middleware';

const router = Router();
router.use(authMiddleware, requirePermission('reports', 'canView'));

router.get('/dashboard', reportsController.getDashboard);
router.get('/sales', reportsController.getSalesChart);
router.get('/pipeline', reportsController.getPipelineChart);

export default router;
