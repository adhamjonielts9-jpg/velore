// ============================================================
// CUSTOMERS SERVICE
// ============================================================

import { prisma } from '../../database/prisma/prisma.client';
import { NotFoundError, ForbiddenError } from '../../common/errors/app.error';
import { CreateCustomerDto, UpdateCustomerDto, CustomerQueryDto } from './dto/customer.dto';
import { logActivity } from '../../common/utils/activity-log.util';
import { getPaginationMeta, getPaginationSkip } from '../../common/utils/pagination.util';
import { Request } from 'express';

export class CustomersService {
  async findAll(query: CustomerQueryDto) {
    const skip = getPaginationSkip(query.page, query.limit);

    const where: any = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.ownerId ? { ownerId: query.ownerId } : {}),
      ...(query.tag ? { tags: { has: query.tag } } : {}),
      ...(query.search
        ? {
            OR: [
              { fullName: { contains: query.search, mode: 'insensitive' } },
              { company: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          owner: { select: { id: true, fullName: true, avatarUrl: true } },
          _count: { select: { deals: true, tasks: true } },
        },
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      data: customers.map((c) => ({
        ...c,
        dealsCount: c._count.deals,
        tasksCount: c._count.tasks,
        _count: undefined,
      })),
      meta: getPaginationMeta(total, query.page, query.limit),
    };
  }

  async findById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, fullName: true, avatarUrl: true } },
        deals: {
          orderBy: { createdAt: 'desc' },
          select: { id: true, title: true, value: true, stage: true, createdAt: true },
        },
        tasks: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, title: true, status: true, dueDate: true, priority: true },
        },
        files: {
          orderBy: { createdAt: 'desc' },
          select: { id: true, filename: true, mimeType: true, size: true, createdAt: true },
        },
        _count: { select: { deals: true, tasks: true, timelines: true } },
      },
    });

    if (!customer) throw new NotFoundError('Mijoz');
    return customer;
  }

  async create(dto: CreateCustomerDto, actorId: string, req: Request) {
    // Owner mavjudligini tekshirish
    const owner = await prisma.user.findUnique({ where: { id: dto.ownerId } });
    if (!owner) throw new NotFoundError('Egasi (owner)');

    const customer = await prisma.customer.create({
      data: {
        fullName: dto.fullName,
        company: dto.company,
        phone: dto.phone,
        address: dto.address,
        status: dto.status,
        tags: dto.tags,
        notes: dto.notes,
        ownerId: dto.ownerId,
      },
      include: {
        owner: { select: { id: true, fullName: true } },
      },
    });

    // Timeline yozish
    await prisma.customerTimeline.create({
      data: {
        customerId: customer.id,
        userId: actorId,
        action: 'CREATED',
        description: `Mijoz yaratildi: ${customer.fullName}`,
      },
    });

    await logActivity({
      userId: actorId,
      action: 'CREATE_CUSTOMER',
      entityType: 'CUSTOMER',
      entityId: customer.id,
      description: `Yangi mijoz yaratildi: ${customer.fullName}`,
      req,
    });

    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto, actorId: string, req: Request) {
    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) throw new NotFoundError('Mijoz');

    const updated = await prisma.customer.update({
      where: { id },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName } : {}),
        ...(dto.company !== undefined ? { company: dto.company } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.address !== undefined ? { address: dto.address } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
        ...(dto.tags !== undefined ? { tags: dto.tags } : {}),
        ...(dto.ownerId !== undefined ? { ownerId: dto.ownerId } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
      include: {
        owner: { select: { id: true, fullName: true } },
      },
    });

    // Status o'zgardi — timeline
    if (dto.status && dto.status !== customer.status) {
      await prisma.customerTimeline.create({
        data: {
          customerId: id,
          userId: actorId,
          action: 'STATUS_CHANGED',
          description: `Status o'zgardi: ${customer.status} → ${dto.status}`,
          meta: { oldStatus: customer.status, newStatus: dto.status },
        },
      });
    }

    await logActivity({
      userId: actorId,
      action: 'UPDATE_CUSTOMER',
      entityType: 'CUSTOMER',
      entityId: id,
      description: `Mijoz yangilandi: ${customer.fullName}`,
      req,
    });

    return updated;
  }

  async delete(id: string, actorId: string, req: Request) {
    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) throw new NotFoundError('Mijoz');

    await prisma.customer.delete({ where: { id } });

    await logActivity({
      userId: actorId,
      action: 'DELETE_CUSTOMER',
      entityType: 'CUSTOMER',
      entityId: id,
      description: `Mijoz o'chirildi: ${customer.fullName}`,
      req,
    });
  }

  async getTimeline(customerId: string, page: number, limit: number) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) throw new NotFoundError('Mijoz');

    const skip = getPaginationSkip(page, limit);
    const [timelines, total] = await Promise.all([
      prisma.customerTimeline.findMany({
        where: { customerId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      }),
      prisma.customerTimeline.count({ where: { customerId } }),
    ]);

    return {
      data: timelines,
      meta: getPaginationMeta(total, page, limit),
    };
  }

  async addTimelineNote(customerId: string, note: string, actorId: string) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) throw new NotFoundError('Mijoz');

    return prisma.customerTimeline.create({
      data: {
        customerId,
        userId: actorId,
        action: 'NOTE_ADDED',
        description: note,
      },
      include: {
        user: { select: { id: true, fullName: true } },
      },
    });
  }
}

export const customersService = new CustomersService();
