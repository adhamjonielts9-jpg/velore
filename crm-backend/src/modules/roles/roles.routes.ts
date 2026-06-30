import { Router } from 'express';
import { rolesController } from './roles.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requireSuperAdmin } from '../../common/middlewares/permission.middleware';

const router = Router();

router.use(authMiddleware, requireSuperAdmin);

router.get('/', rolesController.findAll);
router.post('/', rolesController.create);
router.get('/:id', rolesController.findById);
router.put('/:id', rolesController.update);
router.put('/:id/permissions', rolesController.updatePermissions);
router.delete('/:id', rolesController.delete);

export default router;
