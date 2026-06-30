// ============================================================
// ROLES SERVICE — Dynamic Permission System
// ============================================================

import { prisma } from '../../database/prisma/prisma.client';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../common/errors/app.error';
import { CreateRoleDto, UpdateRoleDto, UpdatePermissionsDto } from './dto/role.dto';
import { logActivity } from '../../common/utils/activity-log.util';
import { Request } from 'express';

export class RolesService {
  async findAll() {
    const roles = await prisma.role.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        permissions: {
          include: { module: true },
        },
        _count: { select: { userRoles: true } },
      },
    });

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      userCount: role._count.userRoles,
      permissions: role.permissions.map((p) => ({
        moduleId: p.moduleId,
        moduleKey: p.module.key,
        moduleName: p.module.name,
        canView: p.canView,
        canCreate: p.canCreate,
        canEdit: p.canEdit,
        canDelete: p.canDelete,
      })),
      createdAt: role.createdAt,
    }));
  }

  async findById(id: string) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: {
        permissions: { include: { module: true } },
        _count: { select: { userRoles: true } },
      },
    });
    if (!role) throw new NotFoundError('Rol');
    return role;
  }

  async create(dto: CreateRoleDto, actorId: string, req: Request) {
    const existing = await prisma.role.findUnique({ where: { name: dto.name } });
    if (existing) throw new ConflictError(`"${dto.name}" nomli rol allaqachon mavjud`);

    const role = await prisma.$transaction(async (tx) => {
      const newRole = await tx.role.create({
        data: { name: dto.name, description: dto.description },
      });

      if (dto.permissions.length > 0) {
        await tx.rolePermission.createMany({
          data: dto.permissions.map((p) => ({
            roleId: newRole.id,
            moduleId: p.moduleId,
            canView: p.canView,
            canCreate: p.canCreate,
            canEdit: p.canEdit,
            canDelete: p.canDelete,
          })),
        });
      }

      return newRole;
    });

    await logActivity({
      userId: actorId,
      action: 'CREATE_ROLE',
      entityType: 'ROLE',
      entityId: role.id,
      description: `Yangi rol yaratildi: ${role.name}`,
      req,
    });

    return this.findById(role.id);
  }

  async update(id: string, dto: UpdateRoleDto, actorId: string, req: Request) {
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundError('Rol');
    if (role.isSystem) throw new ForbiddenError('Tizim rolini o\'zgartirish mumkin emas');

    if (dto.name && dto.name !== role.name) {
      const existing = await prisma.role.findUnique({ where: { name: dto.name } });
      if (existing) throw new ConflictError(`"${dto.name}" nomli rol allaqachon mavjud`);
    }

    const updated = await prisma.role.update({
      where: { id },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
      },
    });

    await logActivity({
      userId: actorId,
      action: 'UPDATE_ROLE',
      entityType: 'ROLE',
      entityId: id,
      description: `Rol yangilandi: ${updated.name}`,
      req,
    });

    return this.findById(id);
  }

  async updatePermissions(id: string, dto: UpdatePermissionsDto, actorId: string, req: Request) {
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundError('Rol');
    if (role.isSystem) throw new ForbiddenError('Super Admin permissionlarini o\'zgartirish mumkin emas');

    // Modulelar mavjudligini tekshirish
    const moduleIds = dto.permissions.map((p) => p.moduleId);
    const modules = await prisma.module.findMany({ where: { id: { in: moduleIds } } });
    if (modules.length !== moduleIds.length) throw new NotFoundError('Bir yoki bir nechta modul');

    await prisma.$transaction(async (tx) => {
      // Eski permissionlarni o'chirish
      await tx.rolePermission.deleteMany({ where: { roleId: id } });

      // Yangilarini qo'shish
      await tx.rolePermission.createMany({
        data: dto.permissions.map((p) => ({
          roleId: id,
          moduleId: p.moduleId,
          canView: p.canView,
          canCreate: p.canCreate,
          canEdit: p.canEdit,
          canDelete: p.canDelete,
        })),
      });
    });

    await logActivity({
      userId: actorId,
      action: 'UPDATE_PERMISSIONS',
      entityType: 'ROLE',
      entityId: id,
      description: `"${role.name}" roli permissionlari yangilandi`,
      req,
    });

    return this.findById(id);
  }

  async delete(id: string, actorId: string, req: Request) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: { _count: { select: { userRoles: true } } },
    });
    if (!role) throw new NotFoundError('Rol');
    if (role.isSystem) throw new ForbiddenError('Tizim rolini o\'chirish mumkin emas');
    if (role._count.userRoles > 0) {
      throw new ConflictError('Bu rolga biriktirilgan xodimlar mavjud. Avval ularni boshqa rolga o\'tkazing');
    }

    await prisma.role.delete({ where: { id } });

    await logActivity({
      userId: actorId,
      action: 'DELETE_ROLE',
      entityType: 'ROLE',
      entityId: id,
      description: `Rol o'chirildi: ${role.name}`,
      req,
    });
  }
}

export const rolesService = new RolesService();
