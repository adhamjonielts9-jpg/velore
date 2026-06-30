import { Router } from 'express';
import { asyncHandler } from '../../common/utils/async.util';
import { sendPaginated } from '../../common/utils/response.util';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requireSuperAdmin } from '../../common/middlewares/permission.middleware';
import { activityLogService, activityLogQuerySchema } from './activity-log.service';

const router = Router();
router.use(authMiddleware, requireSuperAdmin);

router.get('/', asyncHandler(async (req, res) => {
  const query = activityLogQuerySchema.parse(req.query);
  const result = await activityLogService.findAll(query);
  sendPaginated(res, result.data, result.meta);
}));

export default router;
