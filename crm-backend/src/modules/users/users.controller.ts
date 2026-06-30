import { Request, Response } from 'express';
import { usersService } from './users.service';
import {
  createUserSchema,
  updateUserSchema,
  changePasswordSchema,
  updateStatusSchema,
  userQuerySchema,
} from './dto/user.dto';
import { sendSuccess, sendCreated, sendPaginated } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';

export class UsersController {
  findAll = asyncHandler(async (req: Request, res: Response) => {
    const query = userQuerySchema.parse(req.query);
    const result = await usersService.findAll(query);
    sendPaginated(res, result.data, result.meta);
  });

  findById = asyncHandler(async (req: Request, res: Response) => {
    const result = await usersService.findById(req.params.id);
    sendSuccess(res, result);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const dto = createUserSchema.parse(req.body);
    const result = await usersService.create(dto, req.user!.id, req);
    sendCreated(res, result, 'Xodim muvaffaqiyatli yaratildi');
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateUserSchema.parse(req.body);
    const result = await usersService.update(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Xodim ma\'lumotlari yangilandi');
  });

  updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateStatusSchema.parse(req.body);
    await usersService.updateStatus(req.params.id, dto, req.user!.id, req);
    const msg = dto.status === 'BLOCKED' ? 'Xodim bloklandi' : 'Xodim faollashtirildi';
    sendSuccess(res, null, msg);
  });

  changePassword = asyncHandler(async (req: Request, res: Response) => {
    const dto = changePasswordSchema.parse(req.body);
    await usersService.changePassword(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, null, 'Parol muvaffaqiyatli o\'zgartirildi');
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await usersService.delete(req.params.id, req.user!.id, req);
    sendSuccess(res, null, 'Xodim o\'chirildi');
  });
}

export const usersController = new UsersController();
