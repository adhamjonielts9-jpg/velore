import { Router } from 'express';
import { usersController } from './users.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requireSuperAdmin } from '../../common/middlewares/permission.middleware';

const router = Router();

router.use(authMiddleware, requireSuperAdmin);

router.get('/', usersController.findAll);
router.post('/', usersController.create);
router.get('/:id', usersController.findById);
router.put('/:id', usersController.update);
router.patch('/:id/status', usersController.updateStatus);
router.patch('/:id/password', usersController.changePassword);
router.delete('/:id', usersController.delete);

export default router;
