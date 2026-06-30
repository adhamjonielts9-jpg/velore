import { Router } from 'express';
import { customersController } from './customers.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requirePermission } from '../../common/middlewares/permission.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', requirePermission('customers', 'canView'), customersController.findAll);
router.post('/', requirePermission('customers', 'canCreate'), customersController.create);
router.get('/:id', requirePermission('customers', 'canView'), customersController.findById);
router.put('/:id', requirePermission('customers', 'canEdit'), customersController.update);
router.delete('/:id', requirePermission('customers', 'canDelete'), customersController.delete);
router.get('/:id/timeline', requirePermission('customers', 'canView'), customersController.getTimeline);
router.post('/:id/notes', requirePermission('customers', 'canCreate'), customersController.addNote);

export default router;
