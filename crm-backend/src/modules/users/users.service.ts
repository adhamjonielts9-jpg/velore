// ============================================================
// USERS SERVICE
// ============================================================

import bcrypt from 'bcrypt';
import { prisma } from '../../database/prisma/prisma.client';
import { env } from '../../config/env.config';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../common/errors/app.error';
import {
  CreateUserDto,
  UpdateUserDto,
  ChangePasswordDto,
  UpdateStatusDto,
  UserQueryDto,
} from './dto/user.dto';
import { logActivity } from '../../common/utils/activity-log.util';
import { getPaginationMeta, getPaginationSkip } from '../../common/utils/pagination.util';
import { Request } from 'express';

export class UsersService {
  async findAll(query: UserQueryDto) {
    const skip = getPaginationSkip(query.page, query.limit);

    const where = {
      isSuperAdmin: false, // Super Admin ro'yxatda ko'rinmaydi
      ...(query.status ? { status: query.status } : {}),
      ...(query.department ? { department: { contains: query.department, mode: 'insensitive' as const } } : {}),
      ...(query.search
        ? {
            OR: [
              { fullName: { contains: query.search, mode: 'insensitive' as const } },
              { username: { contains: query.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          userRoles: {
            include: { role: { select: { id: true, name: true } } },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: users.map(this.formatUser),
      meta: getPaginationMeta(total, query.page, query.limit),
    };
  }

  async findById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { module: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) throw new NotFoundError('Xodim');
    return this.formatUser(user);
  }

  async create(dto: CreateUserDto, actorId: string, req: Request) {
    const existing = await prisma.user.findUnique({
      where: { username: dto.username },
    });
    if (existing) throw new ConflictError(`"${dto.username}" username allaqachon band`);

    const role = await prisma.role.findUnique({ where: { id: dto.roleId } });
    if (!role) throw new NotFoundError('Rol');

    const passwordHash = await bcrypt.hash(dto.password, env.bcrypt.saltRounds);

    const user = await prisma.user.create({
      data: {
        username: dto.username,
        passwordHash,
        fullName: dto.fullName,
        department: dto.department,
        userRoles: {
          create: { roleId: dto.roleId },
        },
      },
      include: {
        userRoles: {
          include: { role: { select: { id: true, name: true } } },
        },
      },
    });

    await logActivity({
      userId: actorId,
      action: 'CREATE_USER',
      entityType: 'USER',
      entityId: user.id,
      description: `Yangi xodim yaratildi: ${user.fullName}`,
      req,
    });

    return this.formatUser(user);
  }

  async update(id: string, dto: UpdateUserDto, actorId: string, req: Request) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('Xodim');
    if (user.isSuperAdmin) throw new ForbiddenError('Super Admin ma\'lumotlarini o\'zgartirish mumkin emas');

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          ...(dto.fullName ? { fullName: dto.fullName } : {}),
          ...(dto.department !== undefined ? { department: dto.department } : {}),
        },
      });

      if (dto.roleId) {
        const role = await tx.role.findUnique({ where: { id: dto.roleId } });
        if (!role) throw new NotFoundError('Rol');

        await tx.userRole.deleteMany({ where: { userId: id } });
        await tx.userRole.create({ data: { userId: id, roleId: dto.roleId } });
      }
    });

    await logActivity({
      userId: actorId,
      action: 'UPDATE_USER',
      entityType: 'USER',
      entityId: id,
      description: `Xodim ma'lumotlari yangilandi: ${user.fullName}`,
      req,
    });

    return this.findById(id);
  }

  async updateStatus(id: string, dto: UpdateStatusDto, actorId: string, req: Request) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('Xodim');
    if (user.isSuperAdmin) throw new ForbiddenError('Super Adminni bloklash mumkin emas');

    await prisma.user.update({
      where: { id },
      data: { status: dto.status },
    });

    const action = dto.status === 'BLOCKED' ? 'bloklandi' : 'faollashtirildi';
    await logActivity({
      userId: actorId,
      action: `USER_${dto.status}`,
      entityType: 'USER',
      entityId: id,
      description: `Xodim ${action}: ${user.fullName}`,
      req,
    });
  }

  async changePassword(id: string, dto: ChangePasswordDto, actorId: string, req: Request) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('Xodim');
    if (user.isSuperAdmin && actorId !== id) {
      throw new ForbiddenError('Super Admin parolini o\'zgartirish mumkin emas');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, env.bcrypt.saltRounds);

    await prisma.user.update({
      where: { id },
      data: { passwordHash },
    });

    // Barcha refresh tokenlarni bekor qilish
    await prisma.refreshToken.updateMany({
      where: { userId: id },
      data: { isRevoked: true },
    });

    await logActivity({
      userId: actorId,
      action: 'CHANGE_PASSWORD',
      entityType: 'USER',
      entityId: id,
      description: `Xodim paroli o'zgartirildi: ${user.fullName}`,
      req,
    });
  }

  async delete(id: string, actorId: string, req: Request) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('Xodim');
    if (user.isSuperAdmin) throw new ForbiddenError('Super Adminni o\'chirish mumkin emas');

    await prisma.user.delete({ where: { id } });

    await logActivity({
      userId: actorId,
      action: 'DELETE_USER',
      entityType: 'USER',
      entityId: id,
      description: `Xodim o'chirildi: ${user.fullName}`,
      req,
    });
  }

  private formatUser(user: any) {
    const { passwordHash, ...rest } = user;
    return {
      ...rest,
      roles: user.userRoles?.map((ur: any) => ur.role) ?? [],
    };
  }
}

export const usersService = new UsersService();
