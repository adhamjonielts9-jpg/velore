// ============================================================
// AUTH MIDDLEWARE — JWT token tekshiradi
// ============================================================

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.config';
import { UnauthorizedError, InvalidTokenError } from '../errors/app.error';
import { prisma } from '../../database/prisma/prisma.client';
import { JwtPayload } from '../interfaces/jwt.interface';

// Express Request ga user qo'shish
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        username: string;
        fullName: string;
        isSuperAdmin: boolean;
        permissions: Record<string, {
          canView: boolean;
          canCreate: boolean;
          canEdit: boolean;
          canDelete: boolean;
        }>;
      };
    }
  }
}

export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError();
    }

    const token = authHeader.slice(7);
    let payload: JwtPayload;

    try {
      payload = jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
    } catch {
      throw new InvalidTokenError();
    }

    // Foydalanuvchi hali ham aktivligini tekshirish
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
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

    if (!user) throw new InvalidTokenError();
    if (user.status === 'BLOCKED') {
      throw new UnauthorizedError('Sizning hisobingiz bloklangan');
    }

    // Permission map quriladi: { "customers": { canView, canCreate, ... } }
    const permissionsMap: Record<string, {
      canView: boolean;
      canCreate: boolean;
      canEdit: boolean;
      canDelete: boolean;
    }> = {};

    for (const userRole of user.userRoles) {
      for (const perm of userRole.role.permissions) {
        const key = perm.module.key;
        if (!permissionsMap[key]) {
          permissionsMap[key] = {
            canView: false,
            canCreate: false,
            canEdit: false,
            canDelete: false,
          };
        }
        // OR mantiq — biror rolda ruxsat bo'lsa, ruxsat beriladi
        permissionsMap[key].canView = permissionsMap[key].canView || perm.canView;
        permissionsMap[key].canCreate = permissionsMap[key].canCreate || perm.canCreate;
        permissionsMap[key].canEdit = permissionsMap[key].canEdit || perm.canEdit;
        permissionsMap[key].canDelete = permissionsMap[key].canDelete || perm.canDelete;
      }
    }

    req.user = {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      isSuperAdmin: user.isSuperAdmin,
      permissions: permissionsMap,
    };

    next();
  } catch (err) {
    next(err);
  }
}
