// ============================================================
// AUTH CONTROLLER
// ============================================================

import { Request, Response } from 'express';
import { authService } from './auth.service';
import { loginSchema, refreshTokenSchema } from './dto/auth.dto';
import { sendSuccess } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';

export class AuthController {
  login = asyncHandler(async (req: Request, res: Response) => {
    const dto = loginSchema.parse(req.body);
    const result = await authService.login(dto, req);
    sendSuccess(res, result, 'Tizimga muvaffaqiyatli kirildi');
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    const result = await authService.refreshTokens(refreshToken, req);
    sendSuccess(res, result);
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    await authService.logout(req.user!.id, refreshToken, req);
    sendSuccess(res, null, 'Tizimdan muvaffaqiyatli chiqildi');
  });

  getMe = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.getMe(req.user!.id);
    sendSuccess(res, result);
  });
}

export const authController = new AuthController();
