import { Request, Response } from 'express';
import { rolesService } from './roles.service';
import { createRoleSchema, updateRoleSchema, updatePermissionsSchema } from './dto/role.dto';
import { sendSuccess, sendCreated } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';

export class RolesController {
  findAll = asyncHandler(async (_req: Request, res: Response) => {
    const result = await rolesService.findAll();
    sendSuccess(res, result);
  });

  findById = asyncHandler(async (req: Request, res: Response) => {
    const result = await rolesService.findById(req.params.id);
    sendSuccess(res, result);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const dto = createRoleSchema.parse(req.body);
    const result = await rolesService.create(dto, req.user!.id, req);
    sendCreated(res, result, 'Rol muvaffaqiyatli yaratildi');
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateRoleSchema.parse(req.body);
    const result = await rolesService.update(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Rol yangilandi');
  });

  updatePermissions = asyncHandler(async (req: Request, res: Response) => {
    const dto = updatePermissionsSchema.parse(req.body);
    const result = await rolesService.updatePermissions(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Permissionlar yangilandi');
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await rolesService.delete(req.params.id, req.user!.id, req);
    sendSuccess(res, null, 'Rol o\'chirildi');
  });
}

export const rolesController = new RolesController();
