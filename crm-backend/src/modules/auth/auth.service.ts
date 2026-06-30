// ============================================================
// AUTH SERVICE — Login, Logout, Refresh Token
// ============================================================

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../../database/prisma/prisma.client';
import { env } from '../../config/env.config';
import {
  InvalidCredentialsError,
  UserBlockedError,
  InvalidTokenError,
  TokenExpiredError,
} from '../../common/errors/app.error';
import { JwtPayload } from '../../common/interfaces/jwt.interface';
import { LoginDto } from './dto/auth.dto';
import { logActivity } from '../../common/utils/activity-log.util';
import { Request } from 'express';

export class AuthService {
  // --------------------------------------------------------
  // LOGIN
  // --------------------------------------------------------
  async login(dto: LoginDto, req: Request) {
    const user = await prisma.user.findUnique({
      where: { username: dto.username },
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

    if (!user) throw new InvalidCredentialsError();
    if (user.status === 'BLOCKED') throw new UserBlockedError();

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) throw new InvalidCredentialsError();

    // Access + Refresh token yaratish
    const tokens = await this.generateTokens(user.id, user.username, user.isSuperAdmin);

    // LastLoginAt yangilash
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Activity log
    await logActivity({
      userId: user.id,
      action: 'LOGIN',
      description: `${user.fullName} tizimga kirdi`,
      req,
    });

    // Permission map
    const permissions = this.buildPermissionsMap(user.userRoles);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        department: user.department,
        isSuperAdmin: user.isSuperAdmin,
        roles: user.userRoles.map((ur) => ({
          id: ur.role.id,
          name: ur.role.name,
        })),
        permissions,
      },
    };
  }

  // --------------------------------------------------------
  // REFRESH TOKEN
  // --------------------------------------------------------
  async refreshTokens(refreshToken: string, req: Request) {
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.isRevoked) throw new InvalidTokenError();
    if (storedToken.expiresAt < new Date()) throw new TokenExpiredError();
    if (storedToken.user.status === 'BLOCKED') throw new UserBlockedError();

    // Eski tokenni bekor qilish (rotation)
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    const tokens = await this.generateTokens(
      storedToken.user.id,
      storedToken.user.username,
      storedToken.user.isSuperAdmin,
      req,
    );

    return tokens;
  }

  // --------------------------------------------------------
  // LOGOUT
  // --------------------------------------------------------
  async logout(userId: string, refreshToken: string, req: Request): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken, userId },
      data: { isRevoked: true },
    });

    await logActivity({
      userId,
      action: 'LOGOUT',
      description: 'Tizimdan chiqildi',
      req,
    });
  }

  // --------------------------------------------------------
  // GET ME — joriy foydalanuvchi ma'lumotlari
  // --------------------------------------------------------
  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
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

    const permissions = this.buildPermissionsMap(user.userRoles);

    return {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      department: user.department,
      avatarUrl: user.avatarUrl,
      isSuperAdmin: user.isSuperAdmin,
      lastLoginAt: user.lastLoginAt,
      roles: user.userRoles.map((ur) => ({
        id: ur.role.id,
        name: ur.role.name,
      })),
      permissions,
    };
  }

  // --------------------------------------------------------
  // PRIVATE HELPERS
  // --------------------------------------------------------
  private async generateTokens(
    userId: string,
    username: string,
    isSuperAdmin: boolean,
    req?: Request,
  ) {
    const payload: JwtPayload = { sub: userId, username, isSuperAdmin };

    const accessToken = jwt.sign(payload, env.jwt.accessSecret, {
      expiresIn: env.jwt.accessExpiresIn as jwt.SignOptions['expiresIn'],
    });

    const refreshTokenValue = crypto.randomBytes(64).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId,
        token: refreshTokenValue,
        expiresAt,
        ipAddress: req
          ? ((req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? req.socket.remoteAddress ?? null)
          : null,
        userAgent: req?.headers['user-agent'] ?? null,
      },
    });

    return { accessToken, refreshToken: refreshTokenValue };
  }

  private buildPermissionsMap(
    userRoles: Array<{
      role: {
        permissions: Array<{
          module: { key: string };
          canView: boolean;
          canCreate: boolean;
          canEdit: boolean;
          canDelete: boolean;
        }>;
      };
    }>,
  ) {
    const map: Record<string, {
      canView: boolean;
      canCreate: boolean;
      canEdit: boolean;
      canDelete: boolean;
    }> = {};

    for (const ur of userRoles) {
      for (const perm of ur.role.permissions) {
        const key = perm.module.key;
        if (!map[key]) {
          map[key] = { canView: false, canCreate: false, canEdit: false, canDelete: false };
        }
        map[key].canView = map[key].canView || perm.canView;
        map[key].canCreate = map[key].canCreate || perm.canCreate;
        map[key].canEdit = map[key].canEdit || perm.canEdit;
        map[key].canDelete = map[key].canDelete || perm.canDelete;
      }
    }

    return map;
  }
}

export const authService = new AuthService();
