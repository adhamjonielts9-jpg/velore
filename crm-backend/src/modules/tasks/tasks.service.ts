import { prisma } from '../../database/prisma/prisma.client';
import { NotFoundError } from '../../common/errors/app.error';
import { CreateTaskDto, UpdateTaskDto, UpdateTaskStatusDto, TaskQueryDto } from './dto/task.dto';
import { logActivity } from '../../common/utils/activity-log.util';
import { getPaginationMeta, getPaginationSkip } from '../../common/utils/pagination.util';
import { Request } from 'express';

const TASK_INCLUDE = {
  assignedTo: { select: { id: true, fullName: true, avatarUrl: true } },
  createdBy: { select: { id: true, fullName: true } },
  customer: { select: { id: true, fullName: true, company: true } },
  deal: { select: { id: true, title: true } },
};

export class TasksService {
  async findAll(query: TaskQueryDto) {
    const skip = getPaginationSkip(query.page, query.limit);
    const now = new Date();

    const where: any = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.assignedToId ? { assignedToId: query.assignedToId } : {}),
      ...(query.customerId ? { customerId: query.customerId } : {}),
      ...(query.dealId ? { dealId: query.dealId } : {}),
      ...(query.overdue ? { dueDate: { lt: now }, status: { not: 'COMPLETED' } } : {}),
      ...(query.search ? { title: { contains: query.search, mode: 'insensitive' } } : {}),
    };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({ where, skip, take: query.limit, orderBy: { createdAt: 'desc' }, include: TASK_INCLUDE }),
      prisma.task.count({ where }),
    ]);

    return { data: tasks, meta: getPaginationMeta(total, query.page, query.limit) };
  }

  async findById(id: string) {
    const task = await prisma.task.findUnique({ where: { id }, include: TASK_INCLUDE });
    if (!task) throw new NotFoundError('Vazifa');
    return task;
  }

  async create(dto: CreateTaskDto, actorId: string, req: Request) {
    const assignee = await prisma.user.findUnique({ where: { id: dto.assignedToId } });
    if (!assignee) throw new NotFoundError('Biriktirilgan xodim');

    const task = await prisma.task.create({
      data: { ...dto, createdById: actorId },
      include: TASK_INCLUDE,
    });

    if (dto.customerId) {
      await prisma.customerTimeline.create({
        data: {
          customerId: dto.customerId,
          userId: actorId,
          action: 'TASK_CREATED',
          description: `Vazifa yaratildi: ${task.title}`,
          meta: { taskId: task.id },
        },
      });
    }

    await logActivity({ userId: actorId, action: 'CREATE_TASK', entityType: 'TASK', entityId: task.id, description: `Vazifa: ${task.title}`, req });
    return task;
  }

  async update(id: string, dto: UpdateTaskDto, actorId: string, req: Request) {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundError('Vazifa');

    const updated = await prisma.task.update({ where: { id }, data: dto, include: TASK_INCLUDE });
    await logActivity({ userId: actorId, action: 'UPDATE_TASK', entityType: 'TASK', entityId: id, description: `Vazifa yangilandi: ${task.title}`, req });
    return updated;
  }

  async updateStatus(id: string, dto: UpdateTaskStatusDto, actorId: string, req: Request) {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundError('Vazifa');

    const updated = await prisma.task.update({ where: { id }, data: { status: dto.status }, include: TASK_INCLUDE });

    if (task.customerId) {
      await prisma.customerTimeline.create({
        data: {
          customerId: task.customerId,
          userId: actorId,
          action: 'TASK_STATUS_CHANGED',
          description: `Vazifa statusi: ${task.status} → ${dto.status}`,
          meta: { taskId: id },
        },
      });
    }

    await logActivity({ userId: actorId, action: 'UPDATE_TASK_STATUS', entityType: 'TASK', entityId: id, description: `"${task.title}": ${task.status} → ${dto.status}`, req });
    return updated;
  }

  async delete(id: string, actorId: string, req: Request) {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundError('Vazifa');
    await prisma.task.delete({ where: { id } });
    await logActivity({ userId: actorId, action: 'DELETE_TASK', entityType: 'TASK', entityId: id, description: `Vazifa o'chirildi: ${task.title}`, req });
  }
}

export const tasksService = new TasksService();
