import { Request, Response } from 'express';
import { dealsService } from './deals.service';
import { createDealSchema, updateDealSchema, updateDealStageSchema, dealQuerySchema } from './dto/deal.dto';
import { sendSuccess, sendCreated, sendPaginated } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';

export class DealsController {
  findAll = asyncHandler(async (req: Request, res: Response) => {
    const query = dealQuerySchema.parse(req.query);
    const result = await dealsService.findAll(query);
    sendPaginated(res, result.data, result.meta);
  });

  getPipeline = asyncHandler(async (req: Request, res: Response) => {
    const ownerId = req.query.ownerId as string | undefined;
    const result = await dealsService.getPipeline(ownerId);
    sendSuccess(res, result);
  });

  findById = asyncHandler(async (req: Request, res: Response) => {
    const result = await dealsService.findById(req.params.id);
    sendSuccess(res, result);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const dto = createDealSchema.parse(req.body);
    const result = await dealsService.create(dto, req.user!.id, req);
    sendCreated(res, result, 'Bitim yaratildi');
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateDealSchema.parse(req.body);
    const result = await dealsService.update(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Bitim yangilandi');
  });

  updateStage = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateDealStageSchema.parse(req.body);
    const result = await dealsService.updateStage(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Bosqich yangilandi');
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await dealsService.delete(req.params.id, req.user!.id, req);
    sendSuccess(res, null, 'Bitim o\'chirildi');
  });
}

export const dealsController = new DealsController();
