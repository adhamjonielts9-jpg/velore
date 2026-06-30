import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { filesService } from './files.service';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { asyncHandler } from '../../common/utils/async.util';
import { sendSuccess, sendCreated } from '../../common/utils/response.util';
import { z } from 'zod';
import { env } from '../../config/env.config';

const router = Router();
router.use(authMiddleware);

// Multer — temp papkaga yuklaydi, service ko'chiradi
const upload = multer({
  dest: path.join(process.cwd(), 'temp'),
  limits: { fileSize: env.upload.maxFileSizeMb * 1024 * 1024 },
});

router.post(
  '/upload',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400).json({ success: false, error: { code: 'NO_FILE', message: 'Fayl yuklanmadi' } });
      return;
    }
    const { entityType, entityId } = z.object({
      entityType: z.enum(['CUSTOMER', 'DEAL', 'TASK', 'MEETING']),
      entityId: z.string().cuid(),
    }).parse(req.body);

    const result = await filesService.upload(req.file, entityType, entityId, req.user!.id, req);
    sendCreated(res, result, 'Fayl yuklandi');
  }),
);

router.get(
  '/:entityType/:entityId',
  asyncHandler(async (req, res) => {
    const { entityType, entityId } = req.params;
    const result = await filesService.getFilesByEntity(entityType, entityId);
    sendSuccess(res, result);
  }),
);

router.get(
  '/:id/download',
  asyncHandler(async (req, res) => {
    const filePath = await filesService.getFilePath(req.params.id, req.user!.id);
    res.download(filePath);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await filesService.delete(req.params.id, req.user!.id, req.user!.isSuperAdmin, req);
    sendSuccess(res, null, 'Fayl o\'chirildi');
  }),
);

export default router;
