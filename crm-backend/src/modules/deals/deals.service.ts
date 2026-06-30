// ============================================================
// DEALS SERVICE — Sales Pipeline
// ============================================================

import { prisma } from '../../database/prisma/prisma.client';
import { NotFoundError } from '../../common/errors/app.error';
import { CreateDealDto, UpdateDealDto, UpdateDealStageDto, DealQueryDto } from './dto/deal.dto';
import { logActivity } from '../../common/utils/activity-log.util';
import { getPaginationMeta, getPaginationSkip } from '../../common/utils/pagination.util';
import { Request } from 'express';

const DEAL_INCLUDE = {
  customer: { select: { id: true, fullName: true, company: true } },
  owner: { select: { id: true, fullName: true, avatarUrl: true } },
};

export class DealsService {
  async findAll(query: DealQueryDto) {
    const skip = getPaginationSkip(query.page, query.limit);
    const where: any = {
      ...(query.stage ? { stage: query.stage } : {}),
      ...(query.customerId ? { customerId: query.customerId } : {}),
      ...(query.ownerId ? { ownerId: query.ownerId } : {}),
      ...(query.search ? { title: { contains: query.search, mode: 'insensitive' } } : {}),
    };

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: DEAL_INCLUDE,
      }),
      prisma.deal.count({ where }),
    ]);

    return { data: deals, meta: getPaginationMeta(total, query.page, query.limit) };
  }

  // Kanban board uchun — barcha stage lar bo'yicha guruhlangan
  async getPipeline(ownerId?: string) {
    const stages = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'] as const;
    const where: any = ownerId ? { ownerId } : {};

    const deals = await prisma.deal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: DEAL_INCLUDE,
    });

    const pipeline: Record<string, { count: number; totalValue: number; deals: typeof deals }> = {};

    for (const stage of stages) {
      const stageDeals = deals.filter((d) => d.stage === stage);
      pipeline[stage] = {
        count: stageDeals.length,
        totalValue: stageDeals.reduce((sum, d) => sum + Number(d.value), 0),
        deals: stageDeals,
      };
    }

    return pipeline;
  }

  async findById(id: string) {
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        ...DEAL_INCLUDE,
        tasks: { orderBy: { createdAt: 'desc' } },
        files: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!deal) throw new NotFoundError('Bitim');
    return deal;
  }

  async create(dto: CreateDealDto, actorId: string, req: Request) {
    const customer = await prisma.customer.findUnique({ where: { id: dto.customerId } });
    if (!customer) throw new NotFoundError('Mijoz');

    const deal = await prisma.deal.create({
      data: {
        title: dto.title,
        value: dto.value,
        currency: dto.currency,
        stage: dto.stage,
        probability: dto.probability,
        expectedCloseDate: dto.expectedCloseDate,
        notes: dto.notes,
        customerId: dto.customerId,
        ownerId: dto.ownerId,
      },
      include: DEAL_INCLUDE,
    });

    // Customer timeline
    await prisma.customerTimeline.create({
      data: {
        customerId: dto.customerId,
        userId: actorId,
        action: 'DEAL_CREATED',
        description: `Yangi bitim yaratildi: ${deal.title}`,
        meta: { dealId: deal.id },
      },
    });

    await logActivity({
      userId: actorId,
      action: 'CREATE_DEAL',
      entityType: 'DEAL',
      entityId: deal.id,
      description: `Yangi bitim: ${deal.title}`,
      req,
    });

    return deal;
  }

  async update(id: string, dto: UpdateDealDto, actorId: string, req: Request) {
    const deal = await prisma.deal.findUnique({ where: { id } });
    if (!deal) throw new NotFoundError('Bitim');

    const updated = await prisma.deal.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.value !== undefined ? { value: dto.value } : {}),
        ...(dto.currency !== undefined ? { currency: dto.currency } : {}),
        ...(dto.stage !== undefined ? { stage: dto.stage } : {}),
        ...(dto.probability !== undefined ? { probability: dto.probability } : {}),
        ...(dto.expectedCloseDate !== undefined ? { expectedCloseDate: dto.expectedCloseDate } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
        ...(dto.ownerId !== undefined ? { ownerId: dto.ownerId } : {}),
      },
      include: DEAL_INCLUDE,
    });

    await logActivity({
      userId: actorId,
      action: 'UPDATE_DEAL',
      entityType: 'DEAL',
      entityId: id,
      description: `Bitim yangilandi: ${deal.title}`,
      req,
    });

    return updated;
  }

  async updateStage(id: string, dto: UpdateDealStageDto, actorId: string, req: Request) {
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: { customer: true },
    });
    if (!deal) throw new NotFoundError('Bitim');

    const updated = await prisma.deal.update({
      where: { id },
      data: { stage: dto.stage },
      include: DEAL_INCLUDE,
    });

    // Customer timeline
    await prisma.customerTimeline.create({
      data: {
        customerId: deal.customerId,
        userId: actorId,
        action: 'DEAL_STAGE_CHANGED',
        description: `Bitim bosqichi o'zgardi: ${deal.stage} → ${dto.stage}`,
        meta: { dealId: id, oldStage: deal.stage, newStage: dto.stage },
      },
    });

    await logActivity({
      userId: actorId,
      action: 'UPDATE_DEAL_STAGE',
      entityType: 'DEAL',
      entityId: id,
      description: `"${deal.title}" bosqichi: ${deal.stage} → ${dto.stage}`,
      req,
    });

    return updated;
  }

  async delete(id: string, actorId: string, req: Request) {
    const deal = await prisma.deal.findUnique({ where: { id } });
    if (!deal) throw new NotFoundError('Bitim');

    await prisma.deal.delete({ where: { id } });

    await logActivity({
      userId: actorId,
      action: 'DELETE_DEAL',
      entityType: 'DEAL',
      entityId: id,
      description: `Bitim o'chirildi: ${deal.title}`,
      req,
    });
  }
}

export const dealsService = new DealsService();
