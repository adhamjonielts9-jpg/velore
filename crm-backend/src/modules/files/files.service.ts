// ============================================================
// FILES SERVICE — Multer asosida fayl yuklash
// ============================================================

import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../../database/prisma/prisma.client';
import { NotFoundError, ForbiddenError, ValidationError } from '../../common/errors/app.error';
import { env } from '../../config/env.config';
import { logActivity } from '../../common/utils/activity-log.util';
import { Request } from 'express';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'image/jpeg',
  'image/png',
  'image/jpg',
];

export class FilesService {
  async upload(
    file: Express.Multer.File,
    entityType: string,
    entityId: string,
    actorId: string,
    req: Request,
  ) {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      // Yuklangan faylni o'chirish
      fs.unlinkSync(file.path);
      throw new ValidationError('Bu fayl turi qo\'llab-quvvatlanmaydi');
    }

    const maxSize = env.upload.maxFileSizeMb * 1024 * 1024;
    if (file.size > maxSize) {
      fs.unlinkSync(file.path);
      throw new ValidationError(`Fayl hajmi ${env.upload.maxFileSizeMb}MB dan oshmasligi kerak`);
    }

    // Entity mavjudligini tekshirish
    await this.checkEntityExists(entityType, entityId);

    const storedName = `${uuidv4()}${path.extname(file.originalname)}`;
    const destPath = path.join(process.cwd(), env.upload.dir, storedName);

    fs.renameSync(file.path, destPath);

    const saved = await prisma.file.create({
      data: {
        filename: file.originalname,
        storedName,
        path: `/uploads/${storedName}`,
        mimeType: file.mimetype,
        size: file.size,
        entityType: entityType as any,
        entityId,
        uploadedById: actorId,
      },
      include: { uploadedBy: { select: { id: true, fullName: true } } },
    });

    // Customer timeline
    if (entityType === 'CUSTOMER') {
      await prisma.customerTimeline.create({
        data: {
          customerId: entityId,
          userId: actorId,
          action: 'FILE_UPLOADED',
          description: `Fayl yuklandi: ${file.originalname}`,
          meta: { fileId: saved.id },
        },
      });
    }

    await logActivity({
      userId: actorId,
      action: 'UPLOAD_FILE',
      entityType: 'FILE',
      entityId: saved.id,
      description: `Fayl yuklandi: ${file.originalname}`,
      req,
    });

    return saved;
  }

  async getFilesByEntity(entityType: string, entityId: string) {
    return prisma.file.findMany({
      where: { entityType: entityType as any, entityId },
      orderBy: { createdAt: 'desc' },
      include: { uploadedBy: { select: { id: true, fullName: true } } },
    });
  }

  async getFilePath(id: string, _actorId: string): Promise<string> {
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) throw new NotFoundError('Fayl');

    const fullPath = path.join(process.cwd(), env.upload.dir, file.storedName);
    if (!fs.existsSync(fullPath)) throw new NotFoundError('Fayl diskda topilmadi');

    return fullPath;
  }

  async delete(id: string, actorId: string, isSuperAdmin: boolean, req: Request) {
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) throw new NotFoundError('Fayl');

    if (!isSuperAdmin && file.uploadedById !== actorId) {
      throw new ForbiddenError('Faqat o\'z faylingizni o\'chira olasiz');
    }

    const fullPath = path.join(process.cwd(), env.upload.dir, file.storedName);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);

    await prisma.file.delete({ where: { id } });

    await logActivity({
      userId: actorId,
      action: 'DELETE_FILE',
      entityType: 'FILE',
      entityId: id,
      description: `Fayl o'chirildi: ${file.filename}`,
      req,
    });
  }

  private async checkEntityExists(entityType: string, entityId: string) {
    switch (entityType) {
      case 'CUSTOMER':
        const customer = await prisma.customer.findUnique({ where: { id: entityId } });
        if (!customer) throw new NotFoundError('Mijoz');
        break;
      case 'DEAL':
        const deal = await prisma.deal.findUnique({ where: { id: entityId } });
        if (!deal) throw new NotFoundError('Bitim');
        break;
      case 'TASK':
        const task = await prisma.task.findUnique({ where: { id: entityId } });
        if (!task) throw new NotFoundError('Vazifa');
        break;
      case 'MEETING':
        const meeting = await prisma.meeting.findUnique({ where: { id: entityId } });
        if (!meeting) throw new NotFoundError('Uchrashuv');
        break;
      default:
        throw new ValidationError('Noto\'g\'ri entity turi');
    }
  }
}

export const filesService = new FilesService();
