import { Router } from 'express';
import { meetingsController } from './meetings.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requirePermission } from '../../common/middlewares/permission.middleware';

const router = Router();
router.use(authMiddleware);

router.get('/', requirePermission('meetings', 'canView'), meetingsController.findAll);
router.get('/calendar', requirePermission('meetings', 'canView'), meetingsController.getCalendar);
router.post('/', requirePermission('meetings', 'canCreate'), meetingsController.create);
router.get('/:id', requirePermission('meetings', 'canView'), meetingsController.findById);
router.put('/:id', requirePermission('meetings', 'canEdit'), meetingsController.update);
router.delete('/:id', requirePermission('meetings', 'canDelete'), meetingsController.delete);

export default router;
