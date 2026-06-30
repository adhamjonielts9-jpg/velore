import { Router } from 'express';
import { dealsController } from './deals.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requirePermission } from '../../common/middlewares/permission.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', requirePermission('deals', 'canView'), dealsController.findAll);
router.get('/pipeline', requirePermission('deals', 'canView'), dealsController.getPipeline);
router.post('/', requirePermission('deals', 'canCreate'), dealsController.create);
router.get('/:id', requirePermission('deals', 'canView'), dealsController.findById);
router.put('/:id', requirePermission('deals', 'canEdit'), dealsController.update);
router.patch('/:id/stage', requirePermission('deals', 'canEdit'), dealsController.updateStage);
router.delete('/:id', requirePermission('deals', 'canDelete'), dealsController.delete);

export default router;
