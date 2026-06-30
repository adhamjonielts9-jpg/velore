import { Router } from 'express';
import { tasksController } from './tasks.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requirePermission } from '../../common/middlewares/permission.middleware';

const router = Router();
router.use(authMiddleware);

router.get('/', requirePermission('tasks', 'canView'), tasksController.findAll);
router.post('/', requirePermission('tasks', 'canCreate'), tasksController.create);
router.get('/:id', requirePermission('tasks', 'canView'), tasksController.findById);
router.put('/:id', requirePermission('tasks', 'canEdit'), tasksController.update);
router.patch('/:id/status', requirePermission('tasks', 'canEdit'), tasksController.updateStatus);
router.delete('/:id', requirePermission('tasks', 'canDelete'), tasksController.delete);

export default router;
