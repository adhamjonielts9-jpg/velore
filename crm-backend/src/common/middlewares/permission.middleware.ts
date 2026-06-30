// ============================================================
// PERMISSION MIDDLEWARE — Dynamic permission tekshiruvi
// moduleKey va action parametrlari orqali ishlaydi
// ============================================================

import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../errors/app.error';

type PermissionAction = 'canView' | 'canCreate' | 'canEdit' | 'canDelete';

export function requirePermission(moduleKey: string, action: PermissionAction) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;

    if (!user) {
      next(new ForbiddenError());
      return;
    }

    // Super Admin hamma narsaga kira oladi
    if (user.isSuperAdmin) {
      next();
      return;
    }

    const modulePerms = user.permissions[moduleKey];
    if (!modulePerms || !modulePerms[action]) {
      next(new ForbiddenError(`"${moduleKey}" moduliga ruxsat yo'q`));
      return;
    }

    next();
  };
}

// Faqat Super Admin uchun
export function requireSuperAdmin(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.user?.isSuperAdmin) {
    next(new ForbiddenError('Faqat Super Admin uchun'));
    return;
  }
  next();
}
